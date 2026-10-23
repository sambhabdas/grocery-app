import { useState } from 'react';
import { productEmoji } from '../data/products';

export default function ProductImage({ product, className = '', priority = false }) {
  const [failed, setFailed] = useState(false);

  if (failed || !product?.image) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center bg-background text-5xl ${className}`}
        role="img"
        aria-label={product?.name || 'Product'}
      >
        {productEmoji(product)}
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.name}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
