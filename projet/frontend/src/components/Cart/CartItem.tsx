import { ProductWithQuantity } from "../../@types/products";
import { updateCart } from "../../api";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { remove, setCart, setQuantity } from "../../redux/slices/cart.slice";

interface CartItemProps {
  product: ProductWithQuantity;
}

export default function CartItem({ product }: CartItemProps) {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart);

  async function updateQuantity(quantity: number) {
    let newQuantity = quantity;

    if (newQuantity > product.stock) {
      newQuantity = product.stock;
    }

    if (newQuantity < 0) {
      newQuantity = 0;
    }

    const updatedProducts =
      newQuantity === 0
        ? cart.products.filter((cartProduct) => cartProduct.id !== product.id)
        : cart.products.map((cartProduct) =>
            cartProduct.id === product.id
              ? { ...cartProduct, quantity: newQuantity }
              : cartProduct
          );

    if (newQuantity === 0) {
      dispatch(remove(product.id));
    } else {
      dispatch(setQuantity({ id: product.id, quantity: newQuantity }));
    }

    if (!cart.id) {
      console.error("Aucun panier connecté trouvé");
      return;
    }

    try {
      const savedCart = await updateCart(
        cart.id,
        updatedProducts.map((product) => ({
          id: product.id,
          quantity: product.quantity,
        }))
      );

      dispatch(
        setCart({
          id: Number(savedCart.id),
          userId: Number(savedCart.userId),
          products: savedCart.products,
          total: Number(savedCart.total),
        })
      );
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la quantité :", error);
    }
  }

  return (
    <article className="cart-product">
      <img
        src={product.images?.[0] ?? "/rocket-logo-localexpress.svg"}
        alt={product.title}
      />

      <div>
        <h3>{product.title}</h3>

        <ul>
          <li>
            <label htmlFor={`quantity-${product.id}`}>Quantité : </label>
            <input
              type="number"
              id={`quantity-${product.id}`}
              min={0}
              max={product.stock}
              value={product.quantity}
              onChange={(event) => {
                updateQuantity(Number(event.target.value));
              }}
            />
          </li>

          <li>{product.quantity * product.price}€</li>
        </ul>
      </div>
    </article>
  );
}