require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Client } = require("pg");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const port = process.env.PORT || 3000;
app.use(bodyParser.json());
app.use(cors());

const client = new Client();
client.connect(function (err) {
  if (err) {
    throw err;
  }
  console.log("🟢 Connected to database");
});

function authenticateToken(req, res, next) {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader) {
    return res.status(401).json({
      message: "Token manquant",
    });
  }

  const [type, token] = authorizationHeader.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Format du token invalide",
    });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedToken;
    next();
  } catch (error) {
    return res.status(403).json({
      message: "Token invalide ou expiré",
    });
  }
}

async function canAccessCart(cartId, userId, role) {
  if (role === "admin") {
    return true;
  }

  const result = await client.query(
    "SELECT user_id FROM shop.cart WHERE id = $1",
    [cartId],
  );

  if (result.rowCount === 0) {
    return false;
  }

  return Number(result.rows[0].user_id) === Number(userId);
}

const getCart = async (client, id) => {
  const sql = `
      SELECT 
        cart.user_id, product.*, pivot_cart_product.quantity
      FROM shop.cart
        left join shop.pivot_cart_product ON cart.id = cart_id
        left join shop.product ON product.id = product_id
      WHERE cart.id = $1
  `;

  const result = await client.query(sql, [id]);

  const products = result.rows.filter((product) => product.id !== null);

  const cart = {
    id: Number(id),
    products: products,
    total: 0,
    userId: null,
    totalProducts: products.length,
    totalQuantity: 0,
  };

  if (result.rowCount > 0) {
    cart.userId = result.rows[0].user_id;
  }

  if (products.length > 0) {
    cart.total = products.reduce(
      (acc, product) => acc + product.price * product.quantity,
      0,
    );

    cart.totalQuantity = products.reduce(
      (acc, product) => acc + product.quantity,
      0,
    );
  }

  return cart;
};

const addProduct = async (client, cart_id, product) => {
  const isexist = await client.query(
    "SELECT count(*) FROM shop.pivot_cart_product WHERE cart_id = $1 AND product_id = $2",
    [cart_id, product.id],
  );

  if (Number(isexist.rows[0].count) > 0) {
    await client.query(
      "UPDATE shop.pivot_cart_product SET quantity = quantity + $1 WHERE cart_id = $2 AND product_id = $3",
      [product.quantity, cart_id, product.id],
    );
  } else {
    await client.query(
      "INSERT INTO shop.pivot_cart_product (cart_id, product_id, quantity) VALUES ($1, $2, $3)",
      [cart_id, product.id, product.quantity],
    );
  }
};

/* AUTH */
app.post("/auth/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, address } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: "Prénom, nom, email et mot de passe sont obligatoires",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères",
      });
    }

    const existingUser = await client.query(
      "SELECT id FROM shop.user WHERE email = $1",
      [email],
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({
        message: "Un utilisateur existe déjà avec cet email",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await client.query(
      `
      INSERT INTO shop.user 
      (firstName, lastName, email, password_hash, role, phone, address)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, firstName, lastName, email, role, phone, address
      `,
      [
        firstName,
        lastName,
        email,
        passwordHash,
        "user",
        phone || "",
        address || "",
      ],
    );

    return res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur serveur lors de l'inscription",
      error: error.message,
    });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires",
      });
    }

    const result = await client.query(
      `
      SELECT id, firstName, lastName, email, password_hash, role
      FROM shop.user
      WHERE email = $1
      `,
      [email],
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        message: "Identifiants invalides",
      });
    }

    const user = result.rows[0];

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Identifiants invalides",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "2h",
      },
    );

    return res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        firstName: user.firstname,
        lastName: user.lastname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur serveur lors de la connexion",
      error: error.message,
    });
  }
});

/* USERS */
app.get("/users", (req, res) => {
  client
    .query("SELECT * FROM shop.user")
    .then((result) => {
      const users = result.rows;
      res.json({
        users: users,
        total: users.length,
        skip: 0,
        limit: 30,
      });
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

app.get("/users/:id", (req, res) => {
  client
    .query("SELECT * FROM shop.user WHERE id = $1", [req.params.id])
    .then((result) => {
      const user = result.rows;
      if (user.length > 0) {
        res.json(user[0]);
      } else {
        res.status(404).json({ message: "User not found" });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

/* PRODUCTS */
app.get("/products", (req, res) => {
  client
    .query("SELECT * FROM shop.product")
    .then((result) => {
      const products = result.rows;
      res.json({
        products: products,
        total: products.length,
        skip: 0,
        limit: 30,
      });
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

app.get("/products/:id", authenticateToken, (req, res) => {
  client
    .query("SELECT * FROM shop.product WHERE id = $1", [req.params.id])
    .then((result) => {
      const product = result.rows;
      if (product.length > 0) {
        res.json(product[0]);
      } else {
        res.status(404).json({ message: "Product not found" });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

/* USER'S CARTS */
app.get("/carts/users/:id", authenticateToken, (req, res) => {
  const requestedUserId = Number(req.params.id);
  const connectedUserId = Number(req.user.userId);

  if (requestedUserId !== connectedUserId && req.user.role !== "admin") {
    return res.status(403).json({
      message: "Accès interdit à ce panier",
    });
  }

  client
    .query("SELECT * FROM shop.cart WHERE user_id = $1", [req.params.id])
    .then((result) => {
      const carts = result.rows;
      const response = {
        total: carts.length,
        skip: 0,
        limit: 1,
        carts: [],
      };

      Promise.all(carts.map((cart) => getCart(client, cart.id)))
        .then((carts) => {
          response.carts = carts;
          res.json(response);
        })
        .catch((error) => {
          return res.status(500).json({ message: error.message });
        });
    })
    .catch((error) => {
      return res.status(500).json({ message: error.message });
    });
});

app.post("/carts/add", authenticateToken, async (req, res) => {
  const userId = req.user.userId;

  client
    .query("INSERT INTO shop.cart (user_id) VALUES ($1) RETURNING *", [userId])
    .then((result) => {
      const cart = result.rows[0];

      res.json({
        id: cart.id,
        products: [],
        total: 0,
        userId: userId,
        totalProducts: 0,
        totalQuantity: 0,
      });
    })
    .catch((error) => {
      return res.status(500).json({ message: error.message });
    });
});

/* CARTS */
app.get("/me/carts", authenticateToken, (req, res) => {
  const userId = req.user.userId;

  client
    .query("SELECT * FROM shop.cart WHERE user_id = $1", [userId])
    .then((result) => {
      const carts = result.rows;
      const response = {
        total: carts.length,
        skip: 0,
        limit: 1,
        carts: [],
      };

      Promise.all(carts.map((cart) => getCart(client, cart.id)))
        .then((carts) => {
          response.carts = carts;
          res.json(response);
        })
        .catch((error) => {
          return res.status(500).json({ message: error.message });
        });
    })
    .catch((error) => {
      return res.status(500).json({ message: error.message });
    });
});

app.get("/carts/:id", async (req, res) => {
  const cart_id = req.params.id;

  const isAllowed = await canAccessCart(
    cart_id,
    req.user.userId,
    req.user.role,
  );

  if (!isAllowed) {
    return res.status(403).json({
      message: "Accès interdit à ce panier",
    });
  }

  getCart(client, req.params.id)
    .then((cart) => {
      return res.json(cart);
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

app.put("/carts/:id", authenticateToken, async (req, res) => {
  try {
    const { merge, products } = req.body;
    const cart_id = req.params.id;

    const isAllowed = await canAccessCart(
      cart_id,
      req.user.userId,
      req.user.role,
    );

    if (!isAllowed) {
      return res.status(403).json({
        message: "Accès interdit à ce panier",
      });
    }

    if (!Array.isArray(products)) {
      return res.status(400).json({
        message: "Le champ products doit être un tableau",
      });
    }

    // Si merge est false, on vide d'abord le panier en base.
    // Important : ça marche même si products = [].
    if (!merge) {
      await client.query(
        "DELETE FROM shop.pivot_cart_product WHERE cart_id = $1",
        [cart_id],
      );
    }

    await Promise.all(
      products.map((product) => addProduct(client, cart_id, product, true)),
    );

    const cart = await getCart(client, cart_id);

    return res.json(cart);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

app.delete("/carts/:id", async (req, res) => {
  const cart_id = req.params.id;
  
  const isAllowed = await canAccessCart(
    cart_id,
    req.user.userId,
    req.user.role,
  );

  if (!isAllowed) {
    return res.status(403).json({
      message: "Accès interdit à ce panier",
    });
  }

  client
    .query("DELETE FROM shop.cart WHERE id = $1", [req.params.id])
    .then((result) => {
      res.json({ message: "Item deleted" });
    })
    .catch((error) => {
      return res.status(500).json({ message: error });
    });
});

app.listen(port, () => {
  console.log(`Backend (${port})`);
});
