import { Suspense, useEffect } from "react";
import Cart from "../Cart/Cart";
import ProductList from "../product/ProductList";
import Loader from "../Loader/Loader";
import MyErrorBoundary from "../ErrorBoundary/ErrorBoundary";
import { createMyCart, getMyCarts } from "../../api";
import { useAppDispatch } from "../../redux/hooks";
import { setCart } from "../../redux/slices/cart.slice";

export default function MainLayout() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    async function loadUserCart() {
      try {
        const data = await getMyCarts();
        console.log("Paniers utilisateur :", data);

        if (data.carts.length > 0) {
          const cart = data.carts[0];

          console.log("Panier envoyé dans Redux :", cart);

          dispatch(setCart({
            id: Number(cart.id),
            userId: Number(cart.userId),
            products: cart.products,
            total: Number(cart.total),
          }));

          return;
        }

        const newCart = await createMyCart();

        console.log("Nouveau panier créé :", newCart);

        dispatch(setCart({
          id: Number(newCart.id),
          userId: Number(newCart.userId),
          products: newCart.products,
          total: Number(newCart.total),
        }));
      } catch (error) {
        console.error("Erreur lors du chargement du panier :", error);
      }
    }

    loadUserCart();
  }, [dispatch]);

  return (
    <div className="main-layout">
      <MyErrorBoundary fallback={<p>Une erreur s'est produite ... désolée !</p>}>
        <Suspense fallback={<Loader />}>
          <ProductList />
        </Suspense>
      </MyErrorBoundary>
      <Cart />
    </div>
  );
}