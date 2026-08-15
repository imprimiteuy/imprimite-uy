import React, { useState, useRef } from 'react';
import {
  Upload, Type, Shirt, Flame, ChevronDown, ChevronUp, ShoppingBag
} from 'lucide-react';
import type { ProductType, ViewType } from '../types';
import { PopularProducts } from './PopularProducts';
import type { PopularDesign } from './PopularProducts';
import { AssetGallery } from './AssetGallery';
import type { SessionAsset } from './AssetGallery';

interface LeftSidebarProps {
  selectedProduct: ProductType;
  setSelectedProduct: (p: ProductType) => void;
  setActiveView: (v: ViewType) => void;
  onAddText: () => void;
  onAddToCart: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadDesign: (design: PopularDesign) => void;
  sessionAssets: SessionAsset[];
  onAddAssetToCanvas: (asset: SessionAsset) => void;
  onRemoveSessionAsset: (id: string) => void;
}

type Tab = 'popular' | 'tools';

export function LeftSidebar({
  selectedProduct, setSelectedProduct, setActiveView, onAddText, onAddToCart, onUpload, onLoadDesign, sessionAssets, onAddAssetToCanvas, onRemoveSessionAsset
}: LeftSidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab>('popular');
  // Mobile bottom sheet open state
  const [mobileOpen, setMobileOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const SidebarContent = () => (
    <div className="flex flex-col h-full gap-4 overflow-hidden">
      {/* Product Selector */}
      <div className="flex items-center gap-x-3 pb-4 border-b border-white/10 flex-shrink-0">
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
          <Shirt className="text-primary" size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <select
            value={selectedProduct}
            onChange={(e) => {
              setSelectedProduct(e.target.value as ProductType);
              setActiveView('front');
            }}
            className="bg-transparent text-sm font-semibold text-primary w-full outline-none cursor-pointer appearance-none truncate"
          >
            <option value="long_sleeve" className="bg-[#1a1b26]">Remera Manga Larga</option>
            <option value="hoodie" className="bg-[#1a1b26]">Canguro</option>
          </select>
          <p className="text-xs text-white/40 mt-0.5">Sublimation Ready</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex rounded-lg bg-white/5 p-1 gap-1 flex-shrink-0">
        <button
          onClick={() => setActiveTab('popular')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${activeTab === 'popular' ? 'bg-primary/20 text-primary shadow-sm' : 'text-white/50 hover:text-white/80'}`}
        >
          <Flame size={13} />
          Populares
        </button>
        <button
          onClick={() => setActiveTab('tools')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${activeTab === 'tools' ? 'bg-primary/20 text-primary shadow-sm' : 'text-white/50 hover:text-white/80'}`}
        >
          <Type size={13} />
          Herramientas
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'popular' ? (
          <PopularProducts onLoadDesign={onLoadDesign} />
        ) : (
          <div className="flex flex-col gap-3 h-full overflow-hidden">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onUpload}
            />

            {/* Add Text */}
            <button
              onClick={onAddText}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 text-left group flex-shrink-0"
            >
              <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center group-hover:bg-violet-500/20 transition-colors">
                <Type size={18} className="text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white/90">Agregar Texto</p>
                <p className="text-xs text-white/40">Fuentes personalizadas</p>
              </div>
            </button>

            {/* Asset Gallery */}
            <div className="flex-1 overflow-hidden mt-1 border-t border-white/5 pt-3">
              <AssetGallery
                assets={sessionAssets}
                onAddToCanvas={onAddAssetToCanvas}
                onRemoveAsset={onRemoveSessionAsset}
                onUploadNew={() => fileInputRef.current?.click()}
              />
            </div>
          </div>
        )}
      </div>

      {/* Cart Button */}
      <button
        onClick={onAddToCart}
        className="flex-shrink-0 w-full gradient-btn text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-transform active:scale-95"
      >
        <ShoppingBag size={18} />
        Comprar Ahora
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex bg-surface-container/60 backdrop-blur-lg flex-col p-4 border-r border-white/10 shadow-2xl h-full w-72 flex-shrink-0 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Bottom Sheet */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        {/* Toggle Tab */}
        <div className="flex justify-center">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="glass-panel px-6 py-2 rounded-t-2xl flex items-center gap-2 text-sm font-medium text-white/80 border border-white/10 border-b-0"
          >
            {mobileOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            {mobileOpen ? 'Cerrar' : 'Herramientas'}
          </button>
        </div>

        {/* Sheet Content */}
        <div
          className={`bg-surface-container/95 backdrop-blur-xl border-t border-white/10 p-4 transition-all duration-300 ease-in-out overflow-y-auto ${mobileOpen ? 'max-h-[60vh]' : 'max-h-0 p-0 overflow-hidden'}`}
        >
          <SidebarContent />
        </div>
      </div>
    </>
  );
}
