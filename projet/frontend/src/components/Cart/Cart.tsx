import { ProductWithQuantity } from "../../@types/products";
import { updateCart } from "../../api";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { clear, setCart } from "../../redux/slices/cart.slice";
import CartItem from "./CartItem";

export default function Cart() {
  const dispatch = useAppDispatch();

  const cart = useAppSelector(state => state.cart);
  const { products, total } = cart;

  async function handleClearCart() {
    if (!cart.id) {
      console.error("Aucun panier connecté trouvé");
      return;
    }

    try {
      dispatch(clear());

      const savedCart = await updateCart(cart.id, []);

      dispatch(setCart({
        id: Number(savedCart.id),
        userId: Number(savedCart.userId),
        products: savedCart.products,
        total: Number(savedCart.total),
      }));
    } catch (error) {
      console.error("Erreur lors du vidage du panier :", error);
    }
  }

  return (
    <div className="cart">
      <div className="cart-top">
        <div>
          <h2>Votre panier</h2>
          <p className="cart__subtitle">Passez commande en quelques clics</p>
        </div>

        <button
          type="button"
          className="button button--ghost"
          onClick={handleClearCart}
        >
          Vider
        </button>
      </div>

      <section className="cart-products">
        {products.map((product: ProductWithQuantity) => (
          <CartItem key={product.id} product={product} />
        ))}
      </section>

      <section className="cart-total">
        <strong>
          Total : {total}
          <abbr title="EUR">€</abbr>
        </strong>

        <button type="button" className="button button--primary">
          Commander
        </button>
      </section>
    </div>
  );
}