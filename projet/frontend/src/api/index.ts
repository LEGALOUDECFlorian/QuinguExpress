import { Product, ProductsData } from "../@types/products";

const API_URL = import.meta.env.VITE_API_URL;

export async function fetchData<T>(endpoint: `/${string}`): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(response.statusText);
  }

  const data: T = await response.json();
  return data;
}

// la liste des requetes fetch

export const promises = {
	// promesse qui renvoie les produits quand elle est fullfiled
	getAllProducts: fetchData<ProductsData>("/products").then(async (data) => {
		// Attendre 2 secondes pour simuler une latence réseau :
		// await new Promise((resolve) => setTimeout(resolve, 1500));
		// on reorganise data pour avoir nos produits rangés par categories
		const categorizedProducts = data.products.reduce(
			(groups, product) => {
				// Pour chacun des produits, on va récupérer sa catégorie :
				const { category } = product;
				// On vérifie que la catégorie existe déjà dans l'objet :
				if (!groups[category]) {
					// Si la catégorie n'est pas présente, on initialise un tableau vide :
					groups[category] = [];
				}
				// On ajoute le produit actuel au tableau lié à la clé de sa catégorie :
				groups[category].push(product);
				// La valeur retourné est celle que prendra "groups" lors de la prochaine itération.
				return groups;
			},
			{} as { [key: string]: Product[] },
		);
		// on renvoie les datas réorganisées
		return categorizedProducts;
	}),
  fail: fetch("https://url-bidon-pour-recevoir-une-404").then(
    async (response) => {
      // Attendre 2 secondes pour simuler une latence réseau :
      await new Promise((resolve) => setTimeout(resolve, 1500));
      // Convertir la réponse en JSON et la retourner :
      return await response.json();
    },
  ),
	
};

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Identifiants invalides");
  }

  const data: LoginResponse = await response.json();

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  return data;
}

export async function register(
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  phone: string,
  address: string
) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      firstName,
      lastName,
      email,
      password,
      phone,
      address,
    }),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de l'inscription");
  }

  return response.json();
}

export function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    Authorization: `Bearer ${token}`,
  };
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("token"));
}

export async function getMyCarts() {
  const response = await fetch(`${API_URL}/me/carts`, {
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (!response.ok) {
    throw new Error("Impossible de récupérer le panier");
  }

  return response.json();
}

export async function createMyCart() {
  const response = await fetch(`${API_URL}/carts/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    throw new Error("Impossible de créer le panier");
  }

  return response.json();
}

export async function updateCart(cartId: number, products: { id: number; quantity: number }[]) {
  const response = await fetch(`${API_URL}/carts/${cartId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      merge: false,
      products,
    }),
  });

  if (!response.ok) {
    throw new Error("Impossible de mettre à jour le panier");
  }

  return response.json();
}