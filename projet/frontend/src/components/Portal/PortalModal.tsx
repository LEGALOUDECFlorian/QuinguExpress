import { Product } from "../../@types/products";
import { useAppDispatch } from "../../redux/hooks";
import { add } from "../../redux/slices/cart.slice";

interface PortalModalProps {
  product: Product;
  onClose: () => void;
}

const PortalModal: React.FC<PortalModalProps> = ({ product, onClose }) => {
  const dispatch = useAppDispatch();

  // Gestion de l'ajout au panier
  const handleAddToCart = () => {
    dispatch(add(product)); 
    onClose();
  };

  return (
    <div className="overlay" >
      <div className="modal">
        <div className="modal-header">
          <img className="modal-image" src={product.images[0]} alt="" />

          <div className="modal-content">
            <div className="modal-closed">
              <button onClick={(eventClick) => {
                eventClick.stopPropagation();

                onClose();
              }}>
               ❌
              </button>
            </div>
            <div className="modal-description">
              <h3>{product.title}</h3>
              <ul >
                <li>{product.category}</li>
                <li>{product.description}</li>
                <li>Prix: {product.price}<abbr title="EUR">€</abbr></li>
              </ul>
              <div className="modal-button-content">
                <div
                  className="button"
                  onClick={handleAddToCart}
                >
                  Ajouter
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortalModal;
