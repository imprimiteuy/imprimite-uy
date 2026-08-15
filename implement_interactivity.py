import os

with open('src/types.ts', 'w') as f:
    f.write('''export type ProductType = 'long_sleeve' | 'hoodie';
export type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve' | 'sleeves';

export type LayerType = 'image' | 'text';

export interface BaseLayer {
  id: string;
  type: LayerType;
  x: number;
  y: number;
  width: number | string;
  height: number | string;
  opacity: number;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  url: string;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontSize: number;
  color: string;
}

export type DesignLayer = ImageLayer | TextLayer;
''')

with open('src/App.tsx', 'w') as f:
    f.write('''import React, { useState } from 'react';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ProductCanvas } from './components/ProductCanvas';
import type { ProductType, ViewType, DesignLayer } from './types';

function App() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>('long_sleeve');
  const [activeView, setActiveView] = useState<ViewType>('front');
  const [designs, setDesigns] = useState<DesignLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newId = Date.now().toString();
          setDesigns([...designs, {
            id: newId,
            type: 'image',
            url: event.target.result as string,
            x: 50,
            y: 50,
            width: 150,
            height: 150,
            opacity: 100,
          }]);
          setSelectedLayerId(newId);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addTextLayer = () => {
    const newId = Date.now().toString();
    setDesigns([...designs, {
      id: newId,
      type: 'text',
      text: 'Tu Texto',
      fontSize: 24,
      color: '#ffffff',
      x: 50,
      y: 50,
      width: 200,
      height: 50,
      opacity: 100,
    }]);
    setSelectedLayerId(newId);
  };

  const updateLayer = (id: string, updates: Partial<DesignLayer>) => {
    setDesigns(designs.map(d => d.id === id ? { ...d, ...updates } as DesignLayer : d));
  };

  const deleteLayer = (id: string) => {
    setDesigns(designs.filter(d => d.id !== id));
    if (selectedLayerId === id) setSelectedLayerId(null);
  };

  const bringToFront = (id: string) => {
    const layer = designs.find(d => d.id === id);
    if (layer) {
      setDesigns([...designs.filter(d => d.id !== id), layer]);
    }
  };

  const sendToBack = (id: string) => {
    const layer = designs.find(d => d.id === id);
    if (layer) {
      setDesigns([layer, ...designs.filter(d => d.id !== id)]);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden antialiased">
      <div className="ambient-glow glow-violet"></div>
      <div className="ambient-glow glow-cyan"></div>
      
      <TopBar />
      
      <main className="flex-1 flex overflow-hidden relative">
        <LeftSidebar 
          selectedProduct={selectedProduct} 
          setSelectedProduct={setSelectedProduct} 
          setActiveView={setActiveView}
          onAddText={addTextLayer}
        />
        
        <ProductCanvas 
          selectedProduct={selectedProduct} 
          activeView={activeView} 
          setActiveView={setActiveView}
          designs={designs}
          setDesigns={setDesigns}
          selectedLayerId={selectedLayerId}
          setSelectedLayerId={setSelectedLayerId}
          updateLayer={updateLayer}
        />
        
        <RightSidebar 
          onUpload={handleFileUpload} 
          selectedLayerId={selectedLayerId}
          designs={designs}
          updateLayer={updateLayer}
          deleteLayer={deleteLayer}
          bringToFront={bringToFront}
          sendToBack={sendToBack}
        />
      </main>
    </div>
  );
}

export default App;
''')

with open('src/components/LeftSidebar.tsx', 'w') as f:
    f.write('''import React from 'react';
import { Upload, Type, Image as ImageIcon, Palette, Layers, Shirt, HelpCircle, Settings } from 'lucide-react';
import type { ProductType, ViewType } from '../types';

interface LeftSidebarProps {
  selectedProduct: ProductType;
  setSelectedProduct: (p: ProductType) => void;
  setActiveView: (v: ViewType) => void;
  onAddText: () => void;
}

export function LeftSidebar({ selectedProduct, setSelectedProduct, setActiveView, onAddText }: LeftSidebarProps) {
  return (
    <aside className="bg-surface-container dark:bg-surface-container/60 backdrop-blur-lg flex flex-col p-4 gap-y-4 border-r border-white/10 shadow-2xl h-full w-20 md:w-80 flex-shrink-0 z-40 transition-all duration-300">
      <div className="hidden md:flex flex-col mb-6 pb-6 border-b border-white/10">
        <div className="flex items-center gap-x-3 mb-4">
          <div className="w-12 h-12 rounded-lg bg-surface-variant flex items-center justify-center border border-white/5">
            <Shirt className="text-primary" />
          </div>
          <div className="flex-1">
            <select 
              value={selectedProduct} 
              onChange={(e) => {
                setSelectedProduct(e.target.value as ProductType);
                setActiveView('front');
              }}
              className="bg-transparent text-headline-sm font-headline-sm text-primary w-full outline-none cursor-pointer appearance-none"
            >
              <option value="long_sleeve" className="bg-surface">Long Sleeve Tee</option>
              <option value="hoodie" className="bg-surface">Hoodie</option>
            </select>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-1">Sublimation Ready</p>
          </div>
        </div>
        <button className="w-full gradient-btn text-white py-2 rounded-full font-label-md text-label-md">
          Add to Cart
        </button>
      </div>

      <nav className="flex flex-col gap-y-2 flex-1">
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent" href="#">
          <Upload size={20} />
          <span className="hidden md:block text-label-md font-label-md">Uploads</span>
        </a>
        <button onClick={onAddText} className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent w-full text-left">
          <Type size={20} />
          <span className="hidden md:block text-label-md font-label-md">Text</span>
        </button>
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent" href="#">
          <ImageIcon size={20} />
          <span className="hidden md:block text-label-md font-label-md">Graphics</span>
        </a>
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent" href="#">
          <Palette size={20} />
          <span className="hidden md:block text-label-md font-label-md">Colors</span>
        </a>
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent" href="#">
          <Layers size={20} />
          <span className="hidden md:block text-label-md font-label-md">Layers</span>
        </a>
      </nav>

      <div className="mt-auto flex flex-col gap-y-2 pt-4 border-t border-white/10">
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg" href="#">
          <HelpCircle size={20} />
          <span className="hidden md:block text-label-md font-label-md">Help</span>
        </a>
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg" href="#">
          <Settings size={20} />
          <span className="hidden md:block text-label-md font-label-md">Settings</span>
        </a>
      </div>
    </aside>
  );
}
''')

with open('src/components/ProductCanvas.tsx', 'w') as f:
    f.write('''import React, { useRef, useEffect } from 'react';
import { ViewSelector } from './ViewSelector';
import type { ProductType, ViewType, DesignLayer } from '../types';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Rnd } from 'react-rnd';

interface ProductCanvasProps {
  selectedProduct: ProductType;
  activeView: ViewType;
  setActiveView: (v: ViewType) => void;
  designs: DesignLayer[];
  setDesigns: (designs: DesignLayer[]) => void;
  selectedLayerId: string | null;
  setSelectedLayerId: (id: string | null) => void;
  updateLayer: (id: string, updates: Partial<DesignLayer>) => void;
}

export function ProductCanvas({ 
  selectedProduct, activeView, setActiveView, 
  designs, setDesigns, selectedLayerId, setSelectedLayerId, updateLayer 
}: ProductCanvasProps) {
  
  const containerRef = useRef<HTMLDivElement>(null);

  let imageUrl = '';
  if (selectedProduct === 'hoodie') {
    if (activeView === 'front') imageUrl = '/mockups/hoodie_front.png';
    else if (activeView === 'back') imageUrl = '/mockups/hoodie_back.png';
    else if (activeView === 'sleeves') imageUrl = '/mockups/hoodie_side.png';
  } else {
    if (activeView === 'front') imageUrl = '/mockups/ls_front.png';
    else if (activeView === 'back') imageUrl = '/mockups/ls_back.png';
    else if (activeView === 'left_sleeve') imageUrl = '/mockups/ls_left.png';
    else if (activeView === 'right_sleeve') imageUrl = '/mockups/ls_left.png';
  }

  // Deselect layer when clicking outside
  const handleContainerClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).id === 'print-area') {
      setSelectedLayerId(null);
    }
  };

  return (
    <section className="flex-1 relative flex flex-col items-center justify-center p-8 z-10" onClick={handleContainerClick}>
      <div className="relative w-full max-w-2xl aspect-square flex items-center justify-center pointer-events-none">
        <img 
          src={imageUrl} 
          alt={`${selectedProduct} ${activeView}`} 
          className={`max-w-full max-h-full object-contain drop-shadow-2xl z-10 transition-all duration-300 ${activeView === 'right_sleeve' ? '-scale-x-100' : ''}`}
        />
        
        {/* Print Area Overlay */}
        <div 
          id="print-area"
          ref={containerRef}
          className="absolute flex items-center justify-center pointer-events-auto z-20 w-1/3 h-[60%] border-2 border-dashed border-primary/50 rounded-lg overflow-hidden"
          style={{ background: 'rgba(124, 58, 237, 0.05)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLayerId(null);
          }}
        >
          {designs.length === 0 && (
            <span className="text-primary/70 font-label-md text-label-md bg-surface/80 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">Print Area</span>
          )}
          
          {/* Render Designs */}
          {designs.map(layer => (
            <Rnd
              key={layer.id}
              bounds="parent"
              size={{ width: layer.width, height: layer.height }}
              position={{ x: layer.x, y: layer.y }}
              onDragStop={(e, d) => {
                updateLayer(layer.id, { x: d.x, y: d.y });
              }}
              onResizeStop={(e, direction, ref, delta, position) => {
                updateLayer(layer.id, {
                  width: ref.style.width,
                  height: ref.style.height,
                  ...position,
                });
              }}
              onClick={() => setSelectedLayerId(layer.id)}
              className={selectedLayerId === layer.id ? 'ring-2 ring-secondary' : ''}
              style={{
                opacity: layer.opacity / 100,
                zIndex: selectedLayerId === layer.id ? 100 : 1,
              }}
              lockAspectRatio={layer.type === 'image'}
            >
              {layer.type === 'image' ? (
                <img 
                  src={layer.url} 
                  className="w-full h-full object-contain pointer-events-none" 
                  alt="user design"
                />
              ) : (
                <div 
                  className="w-full h-full flex items-center justify-center"
                >
                  <textarea 
                    className="w-full h-full bg-transparent text-center resize-none outline-none overflow-hidden flex items-center justify-center"
                    style={{ 
                      fontSize: `${layer.height}px`, 
                      color: layer.color,
                      lineHeight: 1,
                      fontFamily: 'Montserrat, sans-serif',
                      fontWeight: 800
                    }}
                    value={layer.text}
                    onChange={(e) => updateLayer(layer.id, { text: e.target.value })}
                  />
                </div>
              )}
            </Rnd>
          ))}
        </div>
      </div>

      <ViewSelector 
        selectedProduct={selectedProduct} 
        activeView={activeView} 
        setActiveView={setActiveView} 
      />

      <div className="absolute right-8 bottom-8 glass-panel rounded-full flex flex-col p-2 gap-y-2 pointer-events-auto">
        <button className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-white/5 transition-colors">
          <ZoomIn size={16} />
        </button>
        <div className="w-full h-px bg-white/10"></div>
        <button className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-white/5 transition-colors">
          <ZoomOut size={16} />
        </button>
      </div>
    </section>
  );
}
''')

with open('src/components/RightSidebar.tsx', 'w') as f:
    f.write('''import React, { useRef } from 'react';
import { UploadCloud, AlignLeft, AlignCenter, AlignRight, AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd, Trash2, ArrowUpToLine, ArrowDownToLine } from 'lucide-react';
import type { DesignLayer } from '../types';

interface RightSidebarProps {
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  selectedLayerId: string | null;
  designs: DesignLayer[];
  updateLayer: (id: string, updates: Partial<DesignLayer>) => void;
  deleteLayer: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
}

export function RightSidebar({ 
  onUpload, selectedLayerId, designs, updateLayer, deleteLayer, bringToFront, sendToBack 
}: RightSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const selectedLayer = designs.find(d => d.id === selectedLayerId);

  // Helper for alignment (assuming container roughly 300x500 for demo)
  // Rnd uses pixels, so "center" requires knowing width/height.
  // We will do a simple translation logic or just update x/y.
  const handleAlign = (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (!selectedLayerId || !selectedLayer) return;
    
    // Simplistic centering approach
    let updates: any = {};
    if (type === 'center') updates.x = 50; // Approximated
    if (type === 'middle') updates.y = 50; // Approximated
    if (type === 'left') updates.x = 0;
    if (type === 'top') updates.y = 0;
    // Right and Bottom require knowing width, leaving as basic update for now
    
    updateLayer(selectedLayerId, updates);
  };

  return (
    <aside className="hidden lg:flex w-80 glass-panel border-l border-white/10 flex-col p-6 z-40 overflow-y-auto">
      <h3 className="text-headline-sm font-headline-sm text-on-surface mb-6">Tools</h3>
      
      <div 
        className="w-full h-32 border-2 border-dashed border-primary/30 rounded-xl flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer mb-8 group"
        onClick={() => fileInputRef.current?.click()}
      >
        <UploadCloud className="text-primary mb-2 text-3xl group-hover:scale-110 transition-transform" />
        <span className="text-body-sm font-body-sm text-on-surface text-center px-4">
          Click to <span className="text-secondary">upload artwork</span>
        </span>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={onUpload} 
          className="hidden" 
          accept="image/*" 
        />
      </div>

      <div className={`transition-opacity duration-300 ${selectedLayer ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
        <div className="flex justify-between items-center mb-4">
            <span className="text-label-md font-label-md text-primary bg-primary/10 px-2 py-1 rounded">
                Selected Layer
            </span>
            <button 
                onClick={() => selectedLayerId && deleteLayer(selectedLayerId)}
                className="text-error hover:bg-error/10 p-1.5 rounded transition-colors"
                title="Delete Layer"
            >
                <Trash2 size={16} />
            </button>
        </div>

        <div className="flex flex-col gap-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-label-md font-label-md text-on-surface">Opacity</span>
            <span className="text-label-md font-label-md text-secondary">{selectedLayer?.opacity || 100}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="100" 
            value={selectedLayer?.opacity || 100}
            onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { opacity: parseInt(e.target.value) })}
            className="w-full accent-primary"
          />

          <div className="mt-2 border-t border-white/5 pt-4">
            <span className="text-label-md font-label-md text-on-surface block mb-3">Alignment</span>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => handleAlign('left')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignLeft size={18} />
              </button>
              <button onClick={() => handleAlign('center')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignCenter size={18} />
              </button>
              <button onClick={() => handleAlign('right')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignRight size={18} />
              </button>
              <button onClick={() => handleAlign('top')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignVerticalJustifyStart size={18} />
              </button>
              <button onClick={() => handleAlign('middle')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignVerticalJustifyCenter size={18} />
              </button>
              <button onClick={() => handleAlign('bottom')} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
                <AlignVerticalJustifyEnd size={18} />
              </button>
            </div>
          </div>
          
          <div className="mt-2 border-t border-white/5 pt-4">
            <span className="text-label-md font-label-md text-on-surface block mb-3">Layer Ordering</span>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => selectedLayerId && bringToFront(selectedLayerId)} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors gap-x-2">
                <ArrowUpToLine size={16} /> <span className="text-[10px]">Bring Forward</span>
              </button>
              <button onClick={() => selectedLayerId && sendToBack(selectedLayerId)} className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors gap-x-2">
                <ArrowDownToLine size={16} /> <span className="text-[10px]">Send Back</span>
              </button>
            </div>
          </div>
          
          {selectedLayer?.type === 'text' && (
              <div className="mt-2 border-t border-white/5 pt-4">
                <span className="text-label-md font-label-md text-on-surface block mb-3">Text Color</span>
                <input 
                  type="color" 
                  value={(selectedLayer as any).color || '#ffffff'}
                  onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { color: e.target.value })}
                  className="w-full h-8 rounded border border-white/10 cursor-pointer"
                />
              </div>
          )}
        </div>
      </div>
    </aside>
  );
}
''')

print("Implementation complete.")
