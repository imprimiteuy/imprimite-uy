import React from 'react';
import type { ProductType, ViewType } from '../types';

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
    <div className="glass-panel rounded-full px-4 sm:px-6 py-3 flex items-center gap-x-2 sm:gap-x-4 shadow-xl shadow-primary/5">
      {views.map((v) => (
        <button 
          key={v.id}
          onClick={() => setActiveView(v.id as ViewType)}
          className={`flex flex-col items-center gap-y-1 transition-opacity ${activeView === v.id ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
        >
          <div className={`w-12 h-12 rounded-lg bg-surface-variant overflow-hidden ${activeView === v.id ? 'border-2 border-primary' : 'border border-white/10 hover:border-white/30'}`}>
             <img 
                src={`/mockups/${selectedProduct === 'hoodie' ? 'hoodie' : 'ls'}_${v.id === 'sleeves' ? 'side' : v.id === 'left_sleeve' ? 'left' : v.id === 'right_sleeve' ? 'left' : v.id}.png`} 
                alt={v.label} 
                className={`w-full h-full object-cover ${v.id === 'right_sleeve' ? '-scale-x-100' : ''}`}
              />
          </div>
          <span className={`text-label-md font-label-md ${activeView === v.id ? 'text-primary' : 'text-on-surface-variant'}`}>{v.label}</span>
        </button>
      ))}
    </div>
  );
}
