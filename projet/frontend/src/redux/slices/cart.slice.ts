import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { Product, ProductWithQuantity } from "../../@types/products";

export interface CartState {
  id: number | null;
  userId: number | null;
  products: ProductWithQuantity[];
  total: number;
}

const initialState: CartState = {
  id: null,
  userId: null,
  products: [],
  total: 0
};

// Fonction utilitaire pour calculer le total à partir d'une liste de produits :
function calculateTotal(products: ProductWithQuantity[]): number {
  return products.reduce((total, product) => total + product.price * product.quantity, 0);
}

const slice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action: PayloadAction<CartState>) => {
      state.id = action.payload.id;
      state.userId = action.payload.userId;
      state.products = action.payload.products;
      state.total = action.payload.total;
    },

    add: (state, action: PayloadAction<Product>) => {
      // On récupère un produit existant (ou non) :
      const product = state.products.find(product => product.id === action.payload.id);
      if (product) {
        // Si le produit existe, on augmente sa quantité de 1 :
        product.quantity++;
      } else {
        // Sinon, on ajoute un nouveau produit (au tableau) auquel on assigne la quantité de 1 :
        state.products.push({ ...action.payload, quantity: 1 });
      }
      state.total = calculateTotal(state.products);
    },
    setQuantity: (state, action: PayloadAction<{ id: number, quantity: number }>) => {
      // On récupère le produit via son id :
      const product = state.products.find(product => product.id === action.payload.id);
      if (product) {
        // On met à la jour la quantité :
        product.quantity = action.payload.quantity;
        // On met à jour le total :
        state.total = calculateTotal(state.products);
      }
    },
    remove: (state, action: PayloadAction<number>) => {
      // On filte pour ne garder que les produits correspondant à l'identifiant fourni :
      state.products = state.products.filter(product => product.id !== action.payload);
      // On met à jour le total :
      state.total = calculateTotal(state.products);
    },
    clear: (state) => {
      state.products = [];
      state.total = 0;
    }
  }
});

export const { add, clear, setQuantity, remove, setCart } = slice.actions;

export default slice.reducer;
