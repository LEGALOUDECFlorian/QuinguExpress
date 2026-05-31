import { useState } from "react";
import { Product, ProductWithQuantity } from "../../@types/products";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { add, setCart } from "../../redux/slices/cart.slice";
import { createPortal } from "react-dom";
import PortalModal from "../Portal/PortalModal";
import { updateCart } from "../../api";

interface ProductDetailsProps {
  productDetails: Product;
}

export default function ProductItem({ productDetails }: ProductDetailsProps) {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart);

  const [showModal, setShowModal] = useState<boolean>(false);

  const setIsModaleVisibleToFalse = () => {
    setShowModal(false);
  };

  async function handleAddToCart(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    const existingProduct = cart.products.find(
      (product) => product.id === productDetails.id
    );

    let updatedProducts: ProductWithQuantity[];

    if (existingProduct) {
      updatedProducts = cart.products.map((product) =>
        product.id === productDetails.id
          ? { ...product, quantity: product.quantity + 1 }
          : product
      );
    } else {
      updatedProducts = [
        ...cart.products,
        {
          ...productDetails,
          quantity: 1,
        },
      ];
    }

    dispatch(add(productDetails));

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
      console.error("Erreur lors de la sauvegarde du panier :", error);
    }
  }

  return (
    <>
      <div className="product-card__wrapper" onClick={() => setShowModal(true)}>
        <article className="product-card">
          <div className="product-card__header">
            <h3 className="product-card__title">{productDetails.title}</h3>
          </div>

          <img
            className="product-card__image"
            src={productDetails.images[0]}
            alt={productDetails.title}
          />

          <div className="product-card__content">
            <span className="product-card__price">
              {productDetails.price}
              <abbr title="EUR">€</abbr>
            </span>

            <p className="product-card__description">
              {productDetails.description}
            </p>

            <button
              type="button"
              className="button button--primary"
              onClick={handleAddToCart}
            >
              Ajouter
            </button>
          </div>
        </article>

        {showModal &&
          createPortal(
            <PortalModal
              key={productDetails.id}
              product={productDetails}
              onClose={setIsModaleVisibleToFalse}
            />,
            document.body
          )}
      </div>
    </>
  );
}