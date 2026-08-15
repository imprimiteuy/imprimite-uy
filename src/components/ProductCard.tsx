import type { Product } from '@/types';
import { formatCurrency } from '@/utils';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <div className="product-card" onClick={() => onSelect(product)}>
      <div className="product-image">
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <span className="product-price">{formatCurrency(product.basePrice)}</span>
      </div>
    </div>
  );
}
