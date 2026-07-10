import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Trash2, Edit3, LogOut, User, ImageOff, Loader2, CloudOff
} from 'lucide-react';

interface SavedDesign {
  id: string;
  thumbnail: string; // base64 data URL stored in Firestore
  savedAt: string;
  name: string;
}

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    const loadData = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'users', user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.savedDesigns && Array.isArray(data.savedDesigns)) {
            setDesigns(data.savedDesigns);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Error al cargar tu perfil');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user, navigate]);

  const handleDeleteDesign = async (design: SavedDesign) => {
    if (!user) return;
    setDeletingId(design.id);
    try {
      const remaining = designs.filter(d => d.id !== design.id);
      await updateDoc(doc(db, 'users', user.uid), {
        savedDesigns: remaining,
      });
      setDesigns(remaining);
      toast.success('Diseño eliminado');
    } catch (err) {
      console.error(err);
      toast.error('Error al eliminar el diseño');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col antialiased"
      style={{ background: 'linear-gradient(135deg, #0d0e1a 0%, #111224 50%, #0a0b18 100%)' }}
    >
      {/* Ambient glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-10"
        style={{ background: 'radial-gradient(circle, #a78bfa, transparent)' }} />
      <div className="fixed bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-10"
        style={{ background: 'radial-gradient(circle, #22d3ee, transparent)' }} />

      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center gap-4 px-6 py-4 border-b"
        style={{ background: 'rgba(13,14,26,0.85)', backdropFilter: 'blur(16px)', borderColor: 'rgba(255,255,255,0.07)' }}
      >
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.6)' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#a78bfa')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
        >
          <ArrowLeft size={18} />
          Volver al editor
        </button>

        <div className="flex-1" />

        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all"
          style={{
            color: 'rgba(255,255,255,0.6)',
            borderColor: 'rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)';
            e.currentTarget.style.color = '#ef4444';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
          }}
        >
          <LogOut size={15} />
          Cerrar sesión
        </button>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        {/* Profile card */}
        <div
          className="flex items-center gap-5 p-6 rounded-2xl mb-10 border"
          style={{
            background: 'rgba(255,255,255,0.03)',
            borderColor: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || ''}
              className="w-16 h-16 rounded-full border-2 object-cover"
              style={{ borderColor: 'rgba(167,139,250,0.4)' }}
            />
          ) : (
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(167,139,250,0.15)', border: '2px solid rgba(167,139,250,0.3)' }}
            >
              <User size={28} style={{ color: '#a78bfa' }} />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-white">
              {user?.displayName || 'Mi Perfil'}
            </h1>
            <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {user?.email}
            </p>
          </div>
          <div className="ml-auto flex flex-col items-end gap-1">
            <span className="text-2xl font-bold" style={{ color: '#a78bfa' }}>
              {designs.length}
            </span>
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
              diseños guardados
            </span>
          </div>
        </div>

        {/* Section title */}
        <div className="flex items-center gap-3 mb-6">
          <Edit3 size={18} style={{ color: '#a78bfa' }} />
          <h2 className="text-lg font-semibold text-white">Mis Diseños</h2>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 size={36} className="animate-spin" style={{ color: '#a78bfa' }} />
            <p style={{ color: 'rgba(255,255,255,0.4)' }}>Cargando tus diseños...</p>
          </div>
        ) : !user ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <CloudOff size={48} style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="text-lg font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Iniciá sesión para ver tus diseños
            </p>
          </div>
        ) : designs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <ImageOff size={48} style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="text-lg font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Todavía no guardaste ningún diseño
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)' }}
            >
              Empezar a diseñar
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {designs.map(design => (
              <div
                key={design.id}
                className="group relative rounded-2xl overflow-hidden border transition-all duration-300"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  borderColor: 'rgba(255,255,255,0.07)',
                  aspectRatio: '1 / 1.1',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(167,139,250,0.3)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}
              >
                {/* Preview image — base64 thumbnail from Firestore */}
                {design.thumbnail ? (
                  <img
                    src={design.thumbnail}
                    alt={design.name}
                    className="w-full h-4/5 object-contain p-2"
                    style={{
                      transition: 'transform 0.4s',
                      transformOrigin: 'center',
                      background: 'rgba(0,0,0,0.2)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.04)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                ) : (
                  <div className="w-full h-4/5 flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.2)' }}>
                    <ImageOff size={32} style={{ color: 'rgba(255,255,255,0.1)' }} />
                  </div>
                )}

                {/* Info bar */}
                <div className="absolute bottom-0 left-0 right-0 px-3 py-2.5"
                  style={{ background: 'rgba(10,10,25,0.9)', backdropFilter: 'blur(8px)' }}>
                  <p className="text-xs font-medium text-white truncate">{design.name}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {design.savedAt}
                  </p>
                </div>

                {/* Actions overlay */}
                <div
                  className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                >
                  <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all active:scale-95"
                    style={{ background: 'rgba(167,139,250,0.85)' }}
                  >
                    <Edit3 size={13} />
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteDesign(design)}
                    disabled={deletingId === design.id}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all active:scale-95 disabled:opacity-50"
                    style={{ background: 'rgba(239,68,68,0.8)' }}
                  >
                    {deletingId === design.id
                      ? <Loader2 size={13} className="animate-spin" />
                      : <Trash2 size={13} />
                    }
                    Borrar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
