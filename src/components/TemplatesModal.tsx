import React from 'react';
import { X, LayoutTemplate } from 'lucide-react';
import { TEMPLATES } from '../utils/templates';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (templateId: string) => void;
}

export function TemplatesModal({ isOpen, onClose, onSelect }: TemplatesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-white/10 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-on-surface/50 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
        
        <div className="flex items-center gap-x-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
            <LayoutTemplate size={20} />
          </div>
          <h2 className="text-headline-sm font-headline-sm text-on-surface">Plantillas</h2>
        </div>
        
        <p className="text-body-md text-on-surface/70 mb-6">
          Elige un punto de partida. <strong className="text-red-400">Atención:</strong> Al cargar una plantilla se reemplazará tu diseño actual.
        </p>

        <div className="flex flex-col gap-y-3">
          {Object.entries(TEMPLATES).map(([id, tpl]) => (
            <button
              key={id}
              onClick={() => {
                onSelect(id);
                onClose();
              }}
              className="flex items-center justify-between w-full p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-primary/10 hover:border-primary/30 transition-all text-left group"
            >
              <div>
                <span className="block text-label-lg font-bold text-on-surface group-hover:text-primary transition-colors">
                  {tpl.name}
                </span>
                <span className="block text-body-sm text-on-surface/50 mt-1">
                  Producto: {tpl.product === 'hoodie' ? 'Canguro' : 'Remera Manga Larga'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
