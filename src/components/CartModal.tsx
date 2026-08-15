import React, { useState } from 'react';
import { X, ShoppingBag, CheckCircle } from 'lucide-react';
import type { ProductType } from '../types';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductType;
}

export function CartModal({ isOpen, onClose, product }: CartModalProps) {
  const [size, setSize] = useState('L');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      const price = product === 'hoodie' ? 1200 : 800;
      const res = await fetch('http://localhost:3000/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product,
          size,
          quantity,
          unit_price: price
        })
      });
      const data = await res.json();
      if (data.init_point) {
        window.location.href = data.init_point; // Redirect to MercadoPago
      } else {
        alert("Error: No se recibió enlace de pago");
      }
    } catch (error) {
      console.error(error);
      alert("Error al contactar al servidor de pagos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-white/10 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-on-surface/50 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
        
        <div className="flex items-center gap-x-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
            <ShoppingBag size={20} />
          </div>
          <h2 className="text-headline-sm font-headline-sm text-on-surface">Confirmar Pedido</h2>
        </div>
        
        <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/5">
          <h3 className="font-bold text-white mb-1">
            {product === 'hoodie' ? 'Buzo Canguro Premium' : 'Remera Manga Larga Clásica'}
          </h3>
          <p className="text-on-surface/70 text-sm">Diseño Personalizado</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="flex flex-col gap-y-2">
            <label className="text-label-sm font-bold text-on-surface/70">Talle</label>
            <select 
              className="bg-black/20 border border-primary/20 rounded-lg p-3 text-white focus:outline-none focus:border-primary/50 transition-colors"
              value={size}
              onChange={e => setSize(e.target.value)}
              disabled={loading}
            >
              <option value="S">Small (S)</option>
              <option value="M">Medium (M)</option>
              <option value="L">Large (L)</option>
              <option value="XL">Extra Large (XL)</option>
              <option value="XXL">XXL</option>
            </select>
          </div>
          
          <div className="flex flex-col gap-y-2">
            <label className="text-label-sm font-bold text-on-surface/70">Cantidad</label>
            <input 
              type="number" 
              min="1" 
              max="99"
              className="bg-black/20 border border-primary/20 rounded-lg p-3 text-white focus:outline-none focus:border-primary/50 transition-colors"
              value={quantity}
              onChange={e => setQuantity(parseInt(e.target.value) || 1)}
              disabled={loading}
            />
          </div>
        </div>

        <button 
          onClick={handleAddToCart}
          disabled={loading}
          className="w-full gradient-btn text-white py-3 rounded-xl font-bold text-label-lg hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50"
        >
          {loading ? 'Procesando...' : `Pagar en MercadoPago — $ ${product === 'hoodie' ? 1200 * quantity : 800 * quantity}`}
        </button>
      </div>
    </div>
  );
}
