import os

os.makedirs('src/components', exist_ok=True)

with open('src/App.tsx', 'w') as f:
    f.write('''import React, { useState } from 'react';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ProductCanvas } from './components/ProductCanvas';

export type ProductType = 'long_sleeve' | 'hoodie';
export type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve' | 'sleeves';

export interface DesignLayer {
  id: string;
  url: string;
  x: number;
  y: number;
  scale: number;
}

function App() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>('long_sleeve');
  const [activeView, setActiveView] = useState<ViewType>('front');
  const [designs, setDesigns] = useState<DesignLayer[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setDesigns([...designs, {
            id: Date.now().toString(),
            url: event.target.result as string,
            x: 0,
            y: 0,
            scale: 1,
          }]);
        }
      };
      reader.readAsDataURL(file);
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
        />
        
        <ProductCanvas 
          selectedProduct={selectedProduct} 
          activeView={activeView} 
          setActiveView={setActiveView}
          designs={designs}
        />
        
        <RightSidebar onUpload={handleFileUpload} />
      </main>
    </div>
  );
}

export default App;
''')

with open('src/components/TopBar.tsx', 'w') as f:
    f.write('''import React from 'react';
import { ShoppingCart, Bell, User, Save } from 'lucide-react';

export function TopBar() {
  return (
    <header className="bg-surface/80 backdrop-blur-xl dark:bg-surface/80 flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop h-16 z-50 border-b border-white/10 shadow-xl shadow-primary/5 sticky top-0">
      <div className="flex items-center gap-x-8">
        <span className="text-headline-md font-headline-md font-extrabold text-primary dark:text-primary tracking-tight">
          Imprimite.uy
        </span>
        <nav className="hidden md:flex gap-x-6">
          <a className="text-primary font-bold border-b-2 border-primary pb-1 hover:text-primary transition-colors duration-200" href="#">Products</a>
          <a className="text-on-surface-variant font-body-md hover:text-primary transition-colors duration-200" href="#">Templates</a>
          <a className="text-on-surface-variant font-body-md hover:text-primary transition-colors duration-200" href="#">Projects</a>
        </nav>
      </div>
      <div className="flex items-center gap-x-4">
        <button className="hidden md:flex items-center justify-center px-4 py-2 rounded-full border border-primary text-primary font-label-md hover:bg-primary/10 transition-colors">
          Export
        </button>
        <button className="gradient-btn text-white px-6 py-2 rounded-full font-label-md flex items-center gap-x-2">
          <Save size={18} />
          Save Design
        </button>
        <div className="flex gap-x-2 ml-4 border-l border-white/10 pl-4 items-center">
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <ShoppingCart size={20} />
          </button>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <Bell size={20} />
          </button>
          <div className="w-8 h-8 rounded-full bg-surface-variant ml-2 overflow-hidden border border-white/10 flex items-center justify-center">
            <User size={16} className="text-on-surface-variant" />
          </div>
        </div>
      </div>
    </header>
  );
}
''')

with open('src/components/LeftSidebar.tsx', 'w') as f:
    f.write('''import React from 'react';
import { Upload, Type, Image as ImageIcon, Palette, Layers, Shirt, HelpCircle, Settings } from 'lucide-react';
import { ProductType, ViewType } from '../App';

interface LeftSidebarProps {
  selectedProduct: ProductType;
  setSelectedProduct: (p: ProductType) => void;
  setActiveView: (v: ViewType) => void;
}

export function LeftSidebar({ selectedProduct, setSelectedProduct, setActiveView }: LeftSidebarProps) {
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
        <a className="bg-primary/10 text-primary border-l-4 border-primary rounded-r-lg flex items-center gap-x-3 p-3 transition-transform duration-200 translate-x-1" href="#">
          <Upload size={20} />
          <span className="hidden md:block text-label-md font-label-md">Uploads</span>
        </a>
        <a className="text-on-surface-variant hover:bg-white/5 hover:text-primary transition-colors flex items-center gap-x-3 p-3 rounded-lg border-l-4 border-transparent" href="#">
          <Type size={20} />
          <span className="hidden md:block text-label-md font-label-md">Text</span>
        </a>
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

with open('src/components/RightSidebar.tsx', 'w') as f:
    f.write('''import React, { useRef } from 'react';
import { UploadCloud, AlignLeft, AlignCenter, AlignRight, AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd } from 'lucide-react';

interface RightSidebarProps {
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function RightSidebar({ onUpload }: RightSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <aside className="hidden lg:flex w-80 glass-panel border-l border-white/10 flex-col p-6 z-40 overflow-y-auto">
      <h3 className="text-headline-sm font-headline-sm text-on-surface mb-6">Upload Settings</h3>
      
      <div 
        className="w-full h-40 border-2 border-dashed border-primary/30 rounded-xl flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer mb-8 group"
        onClick={() => fileInputRef.current?.click()}
      >
        <UploadCloud className="text-primary mb-2 text-3xl group-hover:scale-110 transition-transform" />
        <span className="text-body-sm font-body-sm text-on-surface text-center px-4">
          Click to browse or <span className="text-secondary">upload your artwork</span>
        </span>
        <span className="text-[10px] text-on-surface-variant mt-2">PNG, JPG, SVG (Max 10MB)</span>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={onUpload} 
          className="hidden" 
          accept="image/*" 
        />
      </div>

      <div className="flex flex-col gap-y-6">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <span className="text-label-md font-label-md text-on-surface">Layer Opacity</span>
          <span className="text-label-md font-label-md text-secondary">100%</span>
        </div>
        <div className="w-full h-1 bg-surface-variant rounded-full relative">
          <div className="absolute left-0 top-0 h-full bg-primary rounded-full w-full"></div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg border border-primary cursor-pointer"></div>
        </div>

        <div className="mt-4">
          <span className="text-label-md font-label-md text-on-surface block mb-4">Alignment</span>
          <div className="grid grid-cols-3 gap-2">
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignLeft size={18} />
            </button>
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignCenter size={18} />
            </button>
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignRight size={18} />
            </button>
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignVerticalJustifyStart size={18} />
            </button>
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignVerticalJustifyCenter size={18} />
            </button>
            <button className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <AlignVerticalJustifyEnd size={18} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
''')

with open('src/components/ProductCanvas.tsx', 'w') as f:
    f.write('''import React from 'react';
import { ViewSelector } from './ViewSelector';
import { ProductType, ViewType, DesignLayer } from '../App';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface ProductCanvasProps {
  selectedProduct: ProductType;
  activeView: ViewType;
  setActiveView: (v: ViewType) => void;
  designs: DesignLayer[];
}

export function ProductCanvas({ selectedProduct, activeView, setActiveView, designs }: ProductCanvasProps) {
  
  // Dynamic images based on view/product
  let imageUrl = '';
  const text = selectedProduct === 'hoodie' ? 'Hoodie' : 'Long Sleeve';
  
  if (activeView === 'front') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Front`;
  } else if (activeView === 'back') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Back`;
  } else if (activeView === 'left_sleeve') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Left+Sleeve`;
  } else if (activeView === 'right_sleeve') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Right+Sleeve`;
  } else if (activeView === 'sleeves') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Sleeves`;
  }

  return (
    <section className="flex-1 relative flex flex-col items-center justify-center p-8 z-10">
      <div className="relative w-full max-w-2xl aspect-square flex items-center justify-center">
        <img 
          src={imageUrl} 
          alt={`${selectedProduct} ${activeView}`} 
          className="max-w-full max-h-full object-contain drop-shadow-2xl z-10 transition-all duration-300"
        />
        
        {/* Print Area Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="w-1/3 h-1/2 border-2 border-dashed border-primary/50 bg-primary/5 rounded-lg flex flex-col items-center justify-center relative overflow-hidden">
            {designs.length === 0 && (
              <span className="text-primary/70 font-label-md text-label-md bg-surface/80 px-2 py-1 rounded backdrop-blur-sm">Print Area</span>
            )}
            {/* Render Designs */}
            {designs.map(d => (
              <img 
                key={d.id} 
                src={d.url} 
                className="absolute w-full h-full object-contain" 
                style={{ transform: `translate(${d.x}px, ${d.y}px) scale(${d.scale})` }}
                alt="user design"
              />
            ))}
          </div>
        </div>
      </div>

      <ViewSelector 
        selectedProduct={selectedProduct} 
        activeView={activeView} 
        setActiveView={setActiveView} 
      />

      <div className="absolute right-8 bottom-8 glass-panel rounded-full flex flex-col p-2 gap-y-2">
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

with open('src/components/ViewSelector.tsx', 'w') as f:
    f.write('''import React from 'react';
import { ProductType, ViewType } from '../App';

interface ViewSelectorProps {
  selectedProduct: ProductType;
  activeView: ViewType;
  setActiveView: (v: ViewType) => void;
}

export function ViewSelector({ selectedProduct, activeView, setActiveView }: ViewSelectorProps) {
  const views = selectedProduct === 'hoodie' 
    ? [
        { id: 'front', label: 'Frente' },
        { id: 'back', label: 'Espalda' },
        { id: 'sleeves', label: 'Mangas' },
      ]
    : [
        { id: 'front', label: 'Frente' },
        { id: 'back', label: 'Espalda' },
        { id: 'right_sleeve', label: 'Manga Der.' },
        { id: 'left_sleeve', label: 'Manga Izq.' },
      ];

  return (
    <div className="absolute bottom-8 glass-panel rounded-full px-6 py-3 flex items-center gap-x-4 shadow-xl shadow-primary/5">
      {views.map((v) => (
        <button 
          key={v.id}
          onClick={() => setActiveView(v.id as ViewType)}
          className={`flex flex-col items-center gap-y-1 transition-opacity ${activeView === v.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
        >
          <div className={`w-12 h-12 rounded-lg bg-surface-variant overflow-hidden ${activeView === v.id ? 'border-2 border-primary' : 'border border-white/10 hover:border-white/30'}`}>
             <img 
                src={`https://placehold.co/100x100/1E1E28/7c3aed?text=${v.label}`} 
                alt={v.label} 
                className="w-full h-full object-cover"
              />
          </div>
          <span className={`text-label-md font-label-md ${activeView === v.id ? 'text-primary' : 'text-on-surface-variant'}`}>{v.label}</span>
        </button>
      ))}
    </div>
  );
}
''')

with open('src/main.tsx', 'w') as f:
    f.write('''import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
''')
