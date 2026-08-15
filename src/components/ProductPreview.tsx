import type { Product, CustomizedProduct } from '@/types';

interface ProductPreviewProps {
  product: Product;
  customizedProduct?: CustomizedProduct;
  className?: string;
}

export function ProductPreview({ product, customizedProduct, className = '' }: ProductPreviewProps) {
  const displayPrice = customizedProduct?.totalPrice || product.basePrice;

  return (
    <div className={`product-preview ${className}`}>
      <div className="preview-container">
        <img
          src={customizedProduct?.previewUrl || product.imageUrl}
          alt={product.name}
          className="preview-image"
        />
        
        {customizedProduct && (
          <div className="customization-badge">
            <span>Personalizado</span>
          </div>
        )}
      </div>
      
      <div className="preview-info">
        <h3>{product.name}</h3>
        <p className="preview-price">${displayPrice.toFixed(2)}</p>
        
        {customizedProduct?.selectedOptions && (
          <div className="selected-options">
            <h4>Opciones seleccionadas:</h4>
            <ul>
              {Object.entries(customizedProduct.selectedOptions).map(([key, value]) => (
                <li key={key}>
                  <strong>{key}:</strong> {value}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
