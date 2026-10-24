import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="product-card hover-card h-full">
      <Link href={`/product/${product.id}`} className="product-card-image">
        <ProductImage product={product} />
        {product.discount > 0 && product.originalPrice > product.price && (
          <span className="badge badge-accent absolute right-3 top-3">
            -{product.discount}%
          </span>
        )}
      </Link>
      <div className="product-card-content">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
          {product.category}
        </span>
        <Link href={`/product/${product.id}`}>
          <h3 className="product-card-title line-clamp-2">{product.name}</h3>
        </Link>
        <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-gray-600">
          {product.description}
        </p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {product.originalPrice > product.price && (
              <span className="product-card-original-price block">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
            <span className="product-card-price">${product.price.toFixed(2)}</span>
            <span className="ml-1 text-xs font-normal text-gray-500">/ {product.unit}</span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock < 1}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-white shadow-md transition disabled:cursor-not-allowed disabled:bg-gray-300 ${
              added ? 'bg-secondary' : 'bg-primary hover:bg-secondary'
            }`}
          >
            {product.stock < 1 ? 'Sold out' : added ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
