import { useState } from 'react';
import type { Product, CustomizationOption, CustomizedProduct } from '@/types';
import { ProductCard, CustomizationPanel, ProductPreview, DesignEditor } from '@/components';
import { useAuth } from '@/hooks';
import { calculateTotalPrice } from '@/utils';

// Datos de ejemplo
const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Camiseta Básica',
    description: 'Camiseta de algodón 100%',
    basePrice: 19.99,
    imageUrl: '/assets/tshirt.png',
    category: 'clothing',
  },
  {
    id: '2',
    name: 'Taza Personalizada',
    description: 'Taza de cerámica blanca',
    basePrice: 12.99,
    imageUrl: '/assets/mug.png',
    category: 'home',
  },
];

const customizationOptions: CustomizationOption[] = [
  {
    id: 'color',
    name: 'Color',
    type: 'color',
    required: true,
    priceModifier: 0,
    choices: [
      { id: 'red', label: 'Rojo', value: '#ff0000' },
      { id: 'blue', label: 'Azul', value: '#0000ff' },
      { id: 'green', label: 'Verde', value: '#00ff00' },
      { id: 'black', label: 'Negro', value: '#000000' },
    ],
  },
  {
    id: 'size',
    name: 'Talla',
    type: 'size',
    required: true,
    priceModifier: 0,
    choices: [
      { id: 's', label: 'S', value: 'S' },
      { id: 'm', label: 'M', value: 'M' },
      { id: 'l', label: 'L', value: 'L' },
      { id: 'xl', label: 'XL', value: 'XL', priceModifier: 2 },
    ],
  },
  {
    id: 'text',
    name: 'Texto Personalizado',
    type: 'text',
    required: false,
    priceModifier: 3,
  },
];

function App() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'customize' | 'design'>('customize');
  const { user, login, logout, isAuthenticated } = useAuth();

  const handleOptionChange = (optionId: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }));
  };

  const totalPrice = selectedProduct
    ? calculateTotalPrice(selectedProduct.basePrice, selectedOptions, customizationOptions)
    : 0;

  const customizedProduct: CustomizedProduct | undefined = selectedProduct
    ? {
        productId: selectedProduct.id,
        selectedOptions,
        totalPrice,
      }
    : undefined;

  const handleSaveDesign = (designId: string) => {
    alert(`Diseño ${designId} guardado exitosamente!`);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Product Customizer</h1>
        <nav>
          {isAuthenticated && user ? (
            <div className="user-menu">
              <span>Hola, {user.name}</span>
              <button onClick={logout}>Cerrar Sesión</button>
            </div>
          ) : (
            <button onClick={() => login('demo@example.com', 'password')}>
              Iniciar Sesión
            </button>
          )}
        </nav>
      </header>

      <main className="app-main">
        {!selectedProduct ? (
          <section className="product-grid">
            <h2>Selecciona un Producto</h2>
            <div className="grid">
              {sampleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="customizer-workspace">
            <button 
              className="back-button"
              onClick={() => setSelectedProduct(null)}
            >
              ← Volver a Productos
            </button>

            <div className="tabs">
              <button
                className={activeTab === 'customize' ? 'active' : ''}
                onClick={() => setActiveTab('customize')}
              >
                Personalizar
              </button>
              <button
                className={activeTab === 'design' ? 'active' : ''}
                onClick={() => setActiveTab('design')}
              >
                Editor de Diseño
              </button>
            </div>

            <div className="workspace-content">
              <div className="preview-section">
                <ProductPreview
                  product={selectedProduct}
                  customizedProduct={customizedProduct}
                />
              </div>

              {activeTab === 'customize' ? (
                <div className="customization-section">
                  <CustomizationPanel
                    options={customizationOptions}
                    selectedOptions={selectedOptions}
                    onOptionChange={handleOptionChange}
                  />
                  
                  <div className="price-summary">
                    <p>Precio Base: ${selectedProduct.basePrice.toFixed(2)}</p>
                    <p className="total">Total: ${totalPrice.toFixed(2)}</p>
                    <button className="add-to-cart">
                      Agregar al Carrito
                    </button>
                  </div>
                </div>
              ) : (
                <div className="design-section">
                  <DesignEditor onSave={handleSaveDesign} />
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2024 Product Customizer. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

export default App;
