import { useEffect, use } from "react";

import { Product } from "../../@types/products";
import { promises } from "../../api";


import ProductCard from "./ProductCard";

export default function ProductList() {

  const products = use(promises.getAllProducts);

  useEffect(() => {
    console.log("Produits mis à jour :", products);
  }, [products]);

  return (
    <section className="products">
      <h2>Produits</h2>
      <div className="product-list">
        { /* On itère sur chaque entrée (catégorie) de l'objet */}
        {Object.entries(products).map(([category, items]) => (
          <section key={category} className="product-category">
            <h2>{category}</h2>
            { /* On itère sur chaque produit : */}
            {items.map((product: Product) => (
              <ProductCard
                key={product.id}
                productDetails={product}
              />
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
