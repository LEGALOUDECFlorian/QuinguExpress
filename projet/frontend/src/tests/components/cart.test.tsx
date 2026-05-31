import { describe, it, expect, beforeEach } from 'vitest';
import { configureStore, EnhancedStore } from '@reduxjs/toolkit';
import cartReducer, { add, remove, clear, setQuantity } from '../../redux/slices/cart.slice';
import { RootState } from '../../redux/store';

describe('Cart Tests', () => {
  let store: EnhancedStore<{ cart: RootState['cart'] }>;

  beforeEach(() => {
    // Configuration du store pour chaque test
    store = configureStore({
      reducer: {
        cart: cartReducer
      }
    });
  });

  // Mock d'un produit pour les tests
  const mockProduct = {
    id: 1,
    title: "Test Product",
    description: "Test description",
    price: 29.99,
    stock: 5,
    category: "test",
    images: ["test-image.jpg"],
  };

  describe('Ajout au panier', () => {
    it('ajouter un produit au panier', () => {
      store.dispatch(add(mockProduct));
      
      const state = store.getState().cart;
      expect(state.products).toHaveLength(1);
      expect(state.products[0].id).toBe(mockProduct.id);
      expect(state.products[0].quantity).toBe(1);
    });

    it('incrémenter la quantité si le produit existe déjà', () => {
      store.dispatch(add(mockProduct));
      store.dispatch(add(mockProduct));
      
      const state = store.getState().cart;
      expect(state.products).toHaveLength(1);
      expect(state.products[0].quantity).toBe(2);
    });
  });

  describe('Suppression du panier', () => {
    it('supprimer un produit du panier', () => {
      store.dispatch(add(mockProduct));
      store.dispatch(remove(mockProduct.id));
      
      const state = store.getState().cart;
      expect(state.products).toHaveLength(0);
    });

    it('mettre à jour le total après suppression', () => {
      store.dispatch(add(mockProduct));
      const totalAvantSuppression = store.getState().cart.total;
      
      store.dispatch(remove(mockProduct.id));
      const totalApresSuppression = store.getState().cart.total;
      
      expect(totalApresSuppression).toBeLessThan(totalAvantSuppression);
      expect(totalApresSuppression).toBe(0);
    });
  });

  describe('Modification de la quantité', () => {
    it('mettre à jour la quantité d\'un produit', () => {
      store.dispatch(add(mockProduct));
      store.dispatch(setQuantity({ id: mockProduct.id, quantity: 3 }));
      
      const state = store.getState().cart;
      expect(state.products[0].quantity).toBe(3);
    });
  });

  describe('Vidage du panier', () => {
    it('vider complètement le panier', () => {
      store.dispatch(add(mockProduct));
      store.dispatch(add({ ...mockProduct, id: 2 }));
      store.dispatch(clear());
      
      const state = store.getState().cart;
      expect(state.products).toHaveLength(0);
      expect(state.total).toBe(0);
    });
  });

  describe('Calcul du total', () => {
    it('calculer correctement le total du panier', () => {
      store.dispatch(add(mockProduct));
      store.dispatch(setQuantity({ id: mockProduct.id, quantity: 2 }));
      
      const state = store.getState().cart;
      expect(state.total).toBe(mockProduct.price * 2);
    });
  });
});