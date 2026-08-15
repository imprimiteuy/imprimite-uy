import React, { useState } from 'react';
import { ImagePlus, X, FolderOpen } from 'lucide-react';

export interface SessionAsset {
  id: string;
  dataUrl: string;
  name: string;
}

interface AssetGalleryProps {
  assets: SessionAsset[];
  onAddToCanvas: (asset: SessionAsset) => void;
  onRemoveAsset: (id: string) => void;
  onUploadNew: () => void;
}

export function AssetGallery({ assets, onAddToCanvas, onRemoveAsset, onUploadNew }: AssetGalleryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-3 px-1 flex-shrink-0">
        <div className="flex items-center gap-2">
          <FolderOpen size={15} style={{ color: '#22d3ee' }} />
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Mis Archivos
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.35)' }}>
          Sesión
        </span>
      </div>

      {/* Upload button */}
      <button
        onClick={onUploadNew}
        className="w-full flex items-center justify-center gap-2 py-2.5 mb-3 rounded-xl border border-dashed transition-all duration-200 text-xs font-medium flex-shrink-0"
        style={{
          borderColor: 'rgba(34,211,238,0.3)',
          color: 'rgba(34,211,238,0.8)',
          background: 'rgba(34,211,238,0.03)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'rgba(34,211,238,0.6)';
          e.currentTarget.style.background = 'rgba(34,211,238,0.08)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'rgba(34,211,238,0.3)';
          e.currentTarget.style.background = 'rgba(34,211,238,0.03)';
        }}
      >
        <ImagePlus size={14} />
        Subir archivo
      </button>

      {/* Grid */}
      {assets.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <FolderOpen size={24} style={{ color: 'rgba(255,255,255,0.12)' }} />
          </div>
          <p className="text-xs text-center leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Los archivos que subas<br />aparecen acá para reutilizar
          </p>
        </div>
      ) : (
        <div
          className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 pr-1"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}
        >
          {assets.map(asset => {
            const isHovered = hoveredId === asset.id;
            return (
              <div
                key={asset.id}
                className="relative rounded-lg overflow-hidden cursor-pointer group"
                style={{
                  aspectRatio: '1',
                  background: 'rgba(255,255,255,0.03)',
                  border: isHovered ? '1px solid rgba(34,211,238,0.4)' : '1px solid rgba(255,255,255,0.06)',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  boxShadow: isHovered ? '0 4px 16px rgba(34,211,238,0.1)' : 'none',
                }}
                onMouseEnter={() => setHoveredId(asset.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onAddToCanvas(asset)}
              >
                <img
                  src={asset.dataUrl}
                  alt={asset.name}
                  className="w-full h-full object-contain p-1"
                  draggable={false}
                  style={{
                    transition: 'transform 0.25s',
                    transform: isHovered ? 'scale(1.08)' : 'scale(1)',
                  }}
                />

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveAsset(asset.id);
                  }}
                  className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'rgba(239,68,68,0.85)' }}
                >
                  <X size={10} className="text-white" />
                </button>

                {/* Click hint */}
                <div
                  className="absolute inset-x-0 bottom-0 flex items-center justify-center py-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
                >
                  <span className="text-[9px] font-medium text-white/80">Usar</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {assets.length > 0 && (
        <p className="text-[10px] text-center mt-2 flex-shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }}>
          Click en un archivo para agregarlo al lienzo
        </p>
      )}
    </div>
  );
}
