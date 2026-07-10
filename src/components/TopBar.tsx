import React, { useState } from 'react';
import { ShoppingCart, Bell, Save, FileDown, Loader2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface TopBarProps {
  onExport: () => Promise<void> | void;
  onOpenTemplates: () => void;
  onSave: () => void;
  onOpenCart?: () => void;
}

export function TopBar({ onExport, onOpenTemplates, onSave, onOpenCart }: TopBarProps) {
  const [exporting, setExporting] = useState(false);
  const { user, signInWithGoogle, signOut } = useAuth();
  const navigate = useNavigate();

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExport();
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="bg-surface/80 backdrop-blur-xl flex justify-between items-center w-full px-4 md:px-10 h-16 z-50 border-b border-white/10 shadow-xl shadow-primary/5 sticky top-0">
      <div className="flex items-center gap-x-8">
        <span className="text-headline-md font-headline-md font-extrabold text-primary tracking-tight">
          Imprimite.uy
        </span>
        <nav className="hidden md:flex gap-x-6">
          <a className="text-primary font-bold border-b-2 border-primary pb-1" href="#">Productos</a>
          <button onClick={onOpenTemplates} className="text-on-surface-variant font-body-md hover:text-primary transition-colors">Plantillas</button>
          <a className="text-on-surface-variant font-body-md hover:text-primary transition-colors" href="#">Proyectos</a>
        </nav>
      </div>

      <div className="flex items-center gap-x-3">
        {/* Export PDF button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="hidden md:flex items-center justify-center gap-x-2 px-4 py-2 rounded-full border border-primary text-primary font-label-md hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-wait"
        >
          {exporting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Generando…
            </>
          ) : (
            <>
              <FileDown size={16} />
              Exportar PDF
            </>
          )}
        </button>

        <button onClick={onSave} className="gradient-btn text-white px-6 py-2 rounded-full font-label-md flex items-center gap-x-2">
          <Save size={18} />
          Guardar
        </button>

        <div className="flex gap-x-2 ml-4 border-l border-white/10 pl-4 items-center">
          <button onClick={onOpenCart} className="text-on-surface-variant hover:text-primary transition-colors">
            <ShoppingCart size={20} />
          </button>
          <button className="text-on-surface-variant hover:text-primary transition-colors mr-2">
            <Bell size={20} />
          </button>
          
          {user ? (
            <div className="flex items-center gap-x-3">
              <button
                onClick={() => navigate('/profile')}
                className="w-8 h-8 rounded-full overflow-hidden border border-white/10 flex items-center justify-center hover:border-primary/50 transition-colors"
                title="Mi perfil"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
                    {user.email?.[0].toUpperCase() || 'U'}
                  </div>
                )}
              </button>
              <button 
                onClick={signOut}
                className="text-on-surface-variant hover:text-error transition-colors flex items-center justify-center"
                title="Cerrar sesión"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button 
              onClick={signInWithGoogle}
              className="text-primary hover:text-primary/80 font-label-md text-sm transition-colors border border-primary/30 px-3 py-1.5 rounded-full hover:bg-primary/10"
            >
              Iniciar Sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
