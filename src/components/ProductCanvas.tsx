import React from 'react';
import { ViewSelector } from './ViewSelector';
import type { ProductType, ViewType, DesignLayer, TextLayer } from '../types';
import { Undo2, Redo2, Eye, EyeOff } from 'lucide-react';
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
  onUndo: () => void;
  onRedo: () => void;
}

export function ProductCanvas({
  selectedProduct, activeView, setActiveView,
  designs, setDesigns, selectedLayerId, setSelectedLayerId, updateLayer,
  onUndo, onRedo
}: ProductCanvasProps) {
  const [isPreviewMode, setIsPreviewMode] = React.useState(false);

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

  return (
    <section
      className="flex-1 relative flex flex-col items-center justify-start p-4 pb-20 md:pb-8 z-10 gap-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedLayerId(null);
      }}
    >
      {/* View Selector ABOVE canvas — always visible */}
      <div className="relative z-50 flex-shrink-0">
        <ViewSelector
          selectedProduct={selectedProduct}
          activeView={activeView}
          setActiveView={(v) => {
            setSelectedLayerId(null);
            setActiveView(v);
          }}
        />
      </div>

      {/* Undo/Redo & Preview Row */}
      <div className="flex-shrink-0 flex items-center gap-2 glass-panel rounded-full px-3 py-1.5 z-40">
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-white/5 transition-colors"
          onClick={onUndo}
          title="Deshacer"
        >
          <Undo2 size={16} />
        </button>
        <div className="w-px h-4 bg-white/10" />
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:text-primary hover:bg-white/5 transition-colors"
          onClick={onRedo}
          title="Rehacer"
        >
          <Redo2 size={16} />
        </button>
        <div className="w-px h-4 bg-white/10" />
        <button
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isPreviewMode ? 'text-primary bg-primary/10' : 'text-on-surface hover:text-primary hover:bg-white/5'}`}
          onClick={() => {
            setIsPreviewMode(!isPreviewMode);
            if (!isPreviewMode) setSelectedLayerId(null);
          }}
          title={isPreviewMode ? "Salir de vista previa" : "Vista previa"}
        >
          {isPreviewMode ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>

      {/* Canvas container — ID used for html-to-image capture */}
      <div
        id="product-canvas-container"
        className="relative w-full max-w-2xl aspect-square flex items-center justify-center"
        data-canvas-container="true"
      >
        {/* Product image */}
        <img
          src={imageUrl}
          alt={`${selectedProduct} ${activeView}`}
          className={`max-w-full max-h-full object-contain drop-shadow-2xl z-10 transition-all duration-300 pointer-events-none select-none ${activeView === 'right_sleeve' ? '-scale-x-100' : ''}`}
        />

        {/* Print Area guide — visual only, no clipping */}
        {!isPreviewMode && (
          activeView === 'sleeves' ? (
            <>
              <div className="absolute z-20 left-[15%] top-[20%] w-[25%] h-[60%] border-2 border-dashed border-primary/50 rounded-lg pointer-events-none transition-opacity" />
              <div className="absolute z-20 right-[15%] top-[20%] w-[25%] h-[60%] border-2 border-dashed border-primary/50 rounded-lg pointer-events-none transition-opacity" />
            </>
          ) : (
            <div className="absolute z-20 w-1/3 h-[60%] border-2 border-dashed border-primary/50 rounded-lg pointer-events-none transition-opacity" />
          )
        )}

        {/* Layers — free dragging, rotation applied on inner wrapper */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {designs.map(layer => (
            <Rnd
              key={layer.id}
              size={{ width: layer.width, height: layer.height }}
              position={{ x: layer.x, y: layer.y }}
              onDragStop={(_e, d) => updateLayer(layer.id, { x: d.x, y: d.y })}
              onResizeStop={(_e, _dir, ref, _delta, position) => {
                const newW = parseFloat(ref.style.width);
                const newH = parseFloat(ref.style.height);
                if (layer.type === 'text') {
                  const oldH = typeof layer.height === 'string' ? parseFloat(layer.height) : layer.height;
                  const ratio = newH / (oldH || 1);
                  const newFontSize = Math.max(8, Math.round((layer as TextLayer).fontSize * ratio));
                  updateLayer(layer.id, { width: newW, height: newH, ...position, fontSize: newFontSize } as any);
                } else {
                  updateLayer(layer.id, { width: newW, height: newH, ...position });
                }
              }}
              onMouseDown={() => setSelectedLayerId(layer.id)}
              lockAspectRatio={layer.type === 'image'}
              disableDragging={isPreviewMode}
              enableResizing={!isPreviewMode}
              style={{
                opacity: layer.opacity / 100,
                zIndex: selectedLayerId === layer.id ? 100 : 10,
                pointerEvents: isPreviewMode ? 'none' : 'auto',
              }}
              className={selectedLayerId === layer.id && !isPreviewMode ? 'outline outline-2 outline-secondary rounded' : ''}
            >
              {/* Inner wrapper handles rotation without fighting react-rnd's transform */}
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  transform: `rotate(${layer.rotation ?? 0}deg)`,
                  transformOrigin: 'center center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {layer.type === 'image' ? (
                  <img
                    src={(layer as any).url}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none', userSelect: 'none', display: 'block' }}
                    alt="user design"
                    draggable={false}
                  />
                ) : (
                  <textarea
                    style={{
                      width: '100%',
                      height: '100%',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      resize: 'none',
                      textAlign: 'center',
                      fontSize: `${(layer as TextLayer).fontSize}px`,
                      color: (layer as TextLayer).color,
                      lineHeight: 1.2,
                      fontFamily: (layer as TextLayer).fontFamily || 'Montserrat, sans-serif',
                      fontWeight: 800,
                      overflow: 'hidden',
                      padding: '4px',
                      boxSizing: 'border-box',
                    }}
                    value={(layer as TextLayer).text}
                    onChange={(e) => updateLayer(layer.id, { text: e.target.value } as any)}
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            </Rnd>
          ))}
        </div>
      </div>
    </section>
  );
}