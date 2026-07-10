import React, { useState } from 'react';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { ProductCanvas } from './components/ProductCanvas';
import { TemplatesModal } from './components/TemplatesModal';
import { CartModal } from './components/CartModal';
import { TEMPLATES } from './utils/templates';
import type { ProductType, ViewType, DesignLayer, TextLayer, ImageLayer } from './types';
import { ViewDesigns } from './types';
import { exportDesignPDF } from './utils/exportPDF';
import { db } from './firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from './context/AuthContext';
import { Routes, Route } from 'react-router-dom';
import { PaymentResult } from './components/PaymentResult';
import { ProfilePage } from './components/ProfilePage';
import { Toaster, toast } from 'react-hot-toast';
import { toPng } from 'html-to-image';
import { v4 as uuidv4 } from 'uuid';
import type { PopularDesign } from './components/PopularProducts';
import type { SessionAsset } from './components/AssetGallery';

function App() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>('long_sleeve');
  const [activeView, setActiveView] = useState<ViewType>('front');
  const [sessionAssets, setSessionAssets] = useState<SessionAsset[]>([]);
  const { user } = useAuth();

  const [viewDesigns, setViewDesigns] = useState<ViewDesigns>(() => {
    const saved = localStorage.getItem('imprimite_designs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error('Failed to parse designs', e); }
    }
    return {};
  });
  
  // Load designs from Firestore if user logs in
  React.useEffect(() => {
    if (user) {
      const loadUserDesigns = async () => {
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists() && docSnap.data().designs) {
            setViewDesigns(docSnap.data().designs);
            toast.success('Diseños cargados desde la nube ☁️');
          }
        } catch (error) {
          console.error("Error loading user data:", error);
          toast.error('No se pudieron cargar tus diseños');
        }
      };
      loadUserDesigns();
    }
  }, [user]);

  // Compress canvas to small base64 thumbnail for Firestore (no Storage needed)
  const captureThumb = async (): Promise<string> => {
    const el = document.getElementById('product-canvas-container');
    if (!el) return '';
    try {
      // Capture at low res for small file size (~10-15KB)
      const dataUrl = await toPng(el, { quality: 0.6, pixelRatio: 0.3 });
      return dataUrl; // data:image/png;base64,...
    } catch {
      return '';
    }
  };

  const handleSaveToCloud = async () => {
    if (user) {
      const loadingToast = toast.loading('Guardando diseño...');
      try {
        const thumbnail = await captureThumb();

        // Get existing savedDesigns to append
        const docSnap = await getDoc(doc(db, 'users', user.uid));
        const existing = docSnap.exists() ? (docSnap.data().savedDesigns || []) : [];
        const newDesign = {
          id: uuidv4(),
          thumbnail, // base64 string, ~10-15KB
          savedAt: new Date().toLocaleDateString('es-UY'),
          name: `Diseño ${existing.length + 1}`,
        };

        await setDoc(doc(db, 'users', user.uid), {
          designs: viewDesigns,
          updatedAt: new Date(),
          savedDesigns: [...existing, newDesign],
        }, { merge: true });

        toast.success('¡Diseño guardado en la nube! ✨', { id: loadingToast });
      } catch (error) {
        console.error('Error saving designs', error);
        toast.error('Error al guardar en la nube.', { id: loadingToast });
      }
    } else {
      toast.error('Inicia sesión para guardar tus diseños en la nube.');
    }
  };

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Undo/Redo stacks
  const [undoStack, setUndoStack] = useState<ViewDesigns[]>([]);
  const [redoStack, setRedoStack] = useState<ViewDesigns[]>([]);

  const pushHistory = (current: ViewDesigns) => {
    setUndoStack(prev => [...prev, current]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(r => [...r, viewDesigns]);
    setUndoStack(u => u.slice(0, -1));
    setViewDesigns(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack(u => [...u, viewDesigns]);
    setRedoStack(r => r.slice(0, -1));
    setViewDesigns(next);
  };

  React.useEffect(() => {
    localStorage.setItem('imprimite_designs', JSON.stringify(viewDesigns));
  }, [viewDesigns]);

  const handleLoadTemplate = (id: string) => {
    const tpl = TEMPLATES[id];
    if (tpl) {
      setSelectedProduct(tpl.product);
      setActiveView('front');
      pushHistory(viewDesigns);
      setViewDesigns(tpl.designs);
      setSelectedLayerId(null);
      setIsTemplatesOpen(false);
      toast.success('Plantilla cargada 🎨');
    }
  };

  // Compute the key for the current view
  const viewKey = `${selectedProduct}__${activeView}`;
  const designs = viewDesigns[viewKey] || [];

  const setDesigns = (newDesigns: DesignLayer[]) => {
    pushHistory(viewDesigns);
    setViewDesigns(prev => ({ ...prev, [viewKey]: newDesigns }));
  };

  const handleLoadDesign = (design: PopularDesign) => {
    const newId = Date.now().toString();
    setDesigns([{
      id: newId,
      type: 'image',
      url: design.image,
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      opacity: 100,
      rotation: 0,
    } as ImageLayer]);
    setSelectedLayerId(newId);
    toast.success(`Diseño "${design.title}" cargado`);
  };

  const handleAddAssetToCanvas = (asset: SessionAsset) => {
    const img = new Image();
    img.onload = () => {
      const naturalW = img.width;
      const naturalH = img.height;
      let startW = 200;
      let startH = (naturalH / naturalW) * 200;
      if (startH > 300) {
        startH = 300;
        startW = (naturalW / naturalH) * 300;
      }
      const newId = Date.now().toString();
      setDesigns([...designs, {
        id: newId,
        type: 'image',
        url: asset.dataUrl,
        x: 100,
        y: 100,
        width: startW,
        height: startH,
        opacity: 100,
        rotation: 0,
      } as ImageLayer]);
      setSelectedLayerId(newId);
    };
    img.src = asset.dataUrl;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const url = event.target.result as string;
          const newAsset: SessionAsset = {
            id: Date.now().toString(),
            dataUrl: url,
            name: file.name
          };
          setSessionAssets(prev => [...prev, newAsset]);
          handleAddAssetToCanvas(newAsset);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleRemoveSessionAsset = (id: string) => {
    setSessionAssets(prev => prev.filter(a => a.id !== id));
  };

  const addTextLayer = () => {
    const newId = Date.now().toString();
    setDesigns([...designs, {
      id: newId,
      type: 'text',
      text: 'Tu Texto',
      fontSize: 32,
      color: '#ffffff',
      fontFamily: 'Montserrat, sans-serif',
      x: 150,
      y: 150,
      width: 200,
      height: 50,
      opacity: 100,
      rotation: 0,
    } as TextLayer]);
    setSelectedLayerId(newId);
    toast('Texto añadido — ¡edítalo en el lienzo!', { icon: '✍️' });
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
    if (layer) setDesigns([...designs.filter(d => d.id !== id), layer]);
  };

  const sendToBack = (id: string) => {
    const layer = designs.find(d => d.id === id);
    if (layer) setDesigns([layer, ...designs.filter(d => d.id !== id)]);
  };

  const duplicateLayer = (id: string) => {
    const layer = designs.find(d => d.id === id);
    if (layer) {
      const newId = Date.now().toString();
      const duplicate = { ...layer, id: newId, x: layer.x + 20, y: layer.y + 20 };
      setDesigns([...designs, duplicate]);
      setSelectedLayerId(newId);
    }
  };

  const handleExport = async () => {
    toast('Exportando PDF...', { icon: '📄' });
    await exportDesignPDF(viewDesigns, selectedProduct);
  };

  return (
    <Routes>
      <Route path="/" element={
        <div className="flex flex-col h-screen w-screen overflow-hidden antialiased">
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1a1b26',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#a78bfa', secondary: '#1a1b26' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#1a1b26' } },
            }}
          />
          <div className="ambient-glow glow-violet"></div>
          <div className="ambient-glow glow-cyan"></div>

          <TopBar 
            onSave={handleSaveToCloud}
            onExport={handleExport}
            onOpenTemplates={() => setIsTemplatesOpen(true)}
            onOpenCart={() => setIsCartOpen(true)}
          />
          
          <main className="flex-1 flex overflow-hidden relative">
            <LeftSidebar 
              selectedProduct={selectedProduct}
              setSelectedProduct={(p) => { setSelectedProduct(p); setActiveView('front'); }}
              setActiveView={setActiveView}
              onAddText={addTextLayer}
              onAddToCart={() => setIsCartOpen(true)}
              onUpload={handleFileUpload}
              onLoadDesign={handleLoadDesign}
              sessionAssets={sessionAssets}
              onAddAssetToCanvas={handleAddAssetToCanvas}
              onRemoveSessionAsset={handleRemoveSessionAsset}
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
              onUndo={handleUndo}
              onRedo={handleRedo}
            />

            <RightSidebar
              onUpload={handleFileUpload}
              designs={designs}
              selectedLayerId={selectedLayerId}
              updateLayer={updateLayer}
              deleteLayer={deleteLayer}
              bringToFront={bringToFront}
              sendToBack={sendToBack}
              duplicateLayer={duplicateLayer}
            />
          </main>

          <TemplatesModal
            isOpen={isTemplatesOpen}
            onClose={() => setIsTemplatesOpen(false)}
            onSelectTemplate={handleLoadTemplate}
          />
          <CartModal
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            product={selectedProduct}
          />
        </div>
      } />
      <Route path="/success" element={<PaymentResult status="success" />} />
      <Route path="/failure" element={<PaymentResult status="failure" />} />
      <Route path="/pending" element={<PaymentResult status="pending" />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  );
}

export default App;
