import React, { useRef } from 'react';
import {
  UploadCloud, AlignLeft, AlignCenter, AlignRight,
  AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd,
  Trash2, ArrowUpToLine, ArrowDownToLine, Copy, RotateCcw, RotateCw
} from 'lucide-react';
import type { DesignLayer } from '../types';

interface RightSidebarProps {
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  selectedLayerId: string | null;
  designs: DesignLayer[];
  updateLayer: (id: string, updates: Partial<DesignLayer>) => void;
  deleteLayer: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  duplicateLayer: (id: string) => void;
}

export function RightSidebar({
  onUpload, selectedLayerId, designs, updateLayer, deleteLayer,
  bringToFront, sendToBack, duplicateLayer
}: RightSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedLayer = designs.find(d => d.id === selectedLayerId);

  const rotate = (delta: number) => {
    if (!selectedLayerId || !selectedLayer) return;
    const current = selectedLayer.rotation ?? 0;
    updateLayer(selectedLayerId, { rotation: (current + delta + 360) % 360 });
  };

  const handleAlign = (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (!selectedLayerId || !selectedLayer) return;
    const w = typeof selectedLayer.width === 'string'
      ? parseFloat(selectedLayer.width)
      : selectedLayer.width;
    const h = typeof selectedLayer.height === 'string'
      ? parseFloat(selectedLayer.height)
      : selectedLayer.height;
    const container = document.querySelector('[data-canvas-container="true"]');
    const containerW = container ? container.clientWidth : 672;
    const containerH = container ? container.clientHeight : 672;
    
    // Print Area bounds (1/3 width, 60% height, centered)
    const printAreaW = containerW / 3;
    const printAreaH = containerH * 0.6;
    const printAreaX = (containerW - printAreaW) / 2;
    const printAreaY = (containerH - printAreaH) / 2;

    const updates: Partial<DesignLayer> = {};
    if (type === 'left')   updates.x = printAreaX;
    if (type === 'right')  updates.x = printAreaX + printAreaW - w;
    if (type === 'center') updates.x = printAreaX + (printAreaW - w) / 2;
    if (type === 'top')    updates.y = printAreaY;
    if (type === 'bottom') updates.y = printAreaY + printAreaH - h;
    if (type === 'middle') updates.y = printAreaY + (printAreaH - h) / 2;
    updateLayer(selectedLayerId, updates);
  };

  return (
    <aside className="hidden lg:flex w-80 glass-panel border-l border-white/10 flex-col p-6 z-40 overflow-y-auto custom-scrollbar">
      <h3 className="text-headline-sm font-headline-sm text-on-surface mb-6">Tools</h3>

      {/* Upload zone */}
      <div
        className="w-full h-28 border-2 border-dashed border-primary/30 rounded-xl flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer mb-6 group"
        onClick={() => fileInputRef.current?.click()}
      >
        <UploadCloud className="text-primary mb-1 group-hover:scale-110 transition-transform" size={28} />
        <span className="text-body-sm font-body-sm text-on-surface text-center px-4">
          Click to <span className="text-secondary">upload artwork</span>
        </span>
        <input type="file" ref={fileInputRef} onChange={onUpload} className="hidden" accept="image/*" />
      </div>

      {/* Layer controls — dims when nothing selected */}
      <div className={`flex flex-col gap-y-5 transition-opacity duration-300 ${selectedLayer ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>

        {/* Header row */}
        <div className="flex justify-between items-center">
          <span className="text-label-md font-label-md text-primary bg-primary/10 px-2 py-1 rounded">
            {selectedLayer?.type === 'text' ? 'Text Layer' : 'Image Layer'}
          </span>
          <div className="flex gap-x-1">
            <button
              onClick={() => selectedLayerId && duplicateLayer(selectedLayerId)}
              title="Duplicate"
              className="text-secondary hover:bg-secondary/10 p-1.5 rounded transition-colors"
            >
              <Copy size={16} />
            </button>
            <button
              onClick={() => selectedLayerId && deleteLayer(selectedLayerId)}
              title="Delete"
              className="text-error hover:bg-error/10 p-1.5 rounded transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Opacity */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-label-md font-label-md text-on-surface">Opacity</span>
            <span className="text-label-md font-label-md text-secondary">{selectedLayer?.opacity ?? 100}%</span>
          </div>
          <input
            type="range" min="0" max="100"
            value={selectedLayer?.opacity ?? 100}
            onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { opacity: parseInt(e.target.value) })}
            className="w-full accent-primary"
          />
        </div>

        {/* Rotation */}
        <div className="border-t border-white/5 pt-4">
          <div className="flex justify-between items-center mb-3">
            <span className="text-label-md font-label-md text-on-surface">Rotation</span>
            <span className="text-label-md font-label-md text-secondary">{selectedLayer?.rotation ?? 0}°</span>
          </div>
          <input
            type="range" min="0" max="360"
            value={selectedLayer?.rotation ?? 0}
            onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { rotation: parseInt(e.target.value) })}
            className="w-full accent-primary mb-3"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => rotate(-15)}
              className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center gap-x-2 text-on-surface-variant hover:text-primary transition-colors"
            >
              <RotateCcw size={16} />
              <span className="text-[11px]">-15°</span>
            </button>
            <button
              onClick={() => rotate(15)}
              className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center gap-x-2 text-on-surface-variant hover:text-primary transition-colors"
            >
              <RotateCw size={16} />
              <span className="text-[11px]">+15°</span>
            </button>
          </div>
        </div>

        {/* Alignment */}
        <div className="border-t border-white/5 pt-4">
          <span className="text-label-md font-label-md text-on-surface block mb-3">Alignment</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: <AlignLeft size={18}/>, action: 'left' as const },
              { icon: <AlignCenter size={18}/>, action: 'center' as const },
              { icon: <AlignRight size={18}/>, action: 'right' as const },
              { icon: <AlignVerticalJustifyStart size={18}/>, action: 'top' as const },
              { icon: <AlignVerticalJustifyCenter size={18}/>, action: 'middle' as const },
              { icon: <AlignVerticalJustifyEnd size={18}/>, action: 'bottom' as const },
            ].map(({ icon, action }) => (
              <button
                key={action}
                onClick={() => handleAlign(action)}
                className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        {/* Layer ordering */}
        <div className="border-t border-white/5 pt-4">
          <span className="text-label-md font-label-md text-on-surface block mb-3">Layer Order</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => selectedLayerId && bringToFront(selectedLayerId)}
              className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors gap-x-2"
            >
              <ArrowUpToLine size={16} />
              <span className="text-[10px]">Adelante</span>
            </button>
            <button
              onClick={() => selectedLayerId && sendToBack(selectedLayerId)}
              className="p-2 rounded-lg bg-surface-variant hover:bg-surface-bright border border-white/5 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors gap-x-2"
            >
              <ArrowDownToLine size={16} />
              <span className="text-[10px]">Atrás</span>
            </button>
          </div>
        </div>

        {/* Text-specific controls */}
        {selectedLayer?.type === 'text' && (
          <>
            <div className="border-t border-white/5 pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-label-md font-label-md text-on-surface">Tamaño de letra</span>
                <span className="text-label-md font-label-md text-secondary">{(selectedLayer as any).fontSize ?? 24}px</span>
              </div>
              <input
                type="range" min="8" max="200"
                value={(selectedLayer as any).fontSize ?? 24}
                onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { fontSize: parseInt(e.target.value) } as any)}
                className="w-full accent-primary"
              />
            </div>
            <div className="flex flex-col gap-y-2">
              <label className="text-label-sm font-label-sm text-on-surface/70">Fuente tipográfica</label>
              <select
                className="w-full bg-black/20 border border-primary/20 rounded-lg p-2 text-on-surface font-body-sm text-body-sm focus:outline-none focus:border-primary/50"
                value={(selectedLayer as any).fontFamily || 'Montserrat'}
                onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { fontFamily: e.target.value } as any)}
              >
                <option value="Montserrat">Montserrat</option>
                <option value="Inter">Inter</option>
                <option value="Outfit">Outfit</option>
                <option value="Bebas Neue">Bebas Neue</option>
                <option value="Pacifico">Pacifico</option>
                <option value="Permanent Marker">Permanent Marker</option>
              </select>
            </div>
            <div className="flex flex-col gap-y-2">
              <label className="text-label-sm font-label-sm text-on-surface/70">Color del Texto</label>
              <input
                type="color"
                value={(selectedLayer as any).color || '#ffffff'}
                onChange={(e) => selectedLayerId && updateLayer(selectedLayerId, { color: e.target.value } as any)}
                className="w-full h-10 rounded border border-white/10 cursor-pointer bg-transparent"
              />
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
