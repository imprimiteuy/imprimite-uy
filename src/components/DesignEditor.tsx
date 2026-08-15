import type { DesignElement } from '@/types';
import { useDesign, useHistory } from '@/hooks';

interface DesignEditorProps {
  onSave?: (designId: string) => void;
}

export function DesignEditor({ onSave }: DesignEditorProps) {
  const designTools = useDesign();
  const historyTools = useHistory(designTools.design);

  const handleAddText = () => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: 'text',
      content: 'Tu texto aquí',
      position: { x: 100, y: 100, rotation: 0, scale: 1 },
      style: {
        color: '#000000',
        fontSize: 24,
        fontFamily: 'Arial',
        opacity: 1,
      },
    };
    designTools.addElement(newElement);
    historyTools.set({ ...designTools.design, elements: [...designTools.design.elements, newElement] });
  };

  const handleAddShape = () => {
    const newElement: DesignElement = {
      id: crypto.randomUUID(),
      type: 'shape',
      content: 'rectangle',
      position: { x: 150, y: 150, rotation: 0, scale: 1 },
      style: {
        color: '#3498db',
        opacity: 0.8,
      },
    };
    designTools.addElement(newElement);
    historyTools.set({ ...designTools.design, elements: [...designTools.design.elements, newElement] });
  };

  return (
    <div className="design-editor">
      <div className="editor-toolbar">
        <button onClick={handleAddText}>Agregar Texto</button>
        <button onClick={handleAddShape}>Agregar Forma</button>
        <button 
          onClick={historyTools.undo} 
          disabled={!historyTools.canUndo}
        >
          Deshacer
        </button>
        <button 
          onClick={historyTools.redo} 
          disabled={!historyTools.canRedo}
        >
          Rehacer
        </button>
        <button onClick={() => onSave?.(designTools.design.id)}>
          Guardar Diseño
        </button>
        <button onClick={designTools.clearDesign} className="danger">
          Limpiar
        </button>
      </div>

      <div className="editor-canvas">
        <div className="canvas-area">
          {designTools.design.elements.map((element) => (
            <div
              key={element.id}
              className={`design-element ${element.type} ${
                designTools.selectedElementId === element.id ? 'selected' : ''
              }`}
              style={{
                left: `${element.position.x}px`,
                top: `${element.position.y}px`,
                transform: `rotate(${element.position.rotation}deg) scale(${element.position.scale})`,
                backgroundColor: element.style.color,
                opacity: element.style.opacity,
                fontSize: element.style.fontSize,
                fontFamily: element.style.fontFamily,
              }}
              onClick={() => designTools.selectElement(element.id)}
            >
              {element.type === 'text' && element.content}
            </div>
          ))}
        </div>
      </div>

      {designTools.selectedElement && (
        <div className="element-properties">
          <h4>Propiedades del Elemento</h4>
          <div className="property-group">
            <label>Posición X:</label>
            <input
              type="number"
              value={designTools.selectedElement.position.x}
              onChange={(e) =>
                designTools.updateElementPosition(designTools.selectedElement!.id, {
                  x: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="property-group">
            <label>Posición Y:</label>
            <input
              type="number"
              value={designTools.selectedElement.position.y}
              onChange={(e) =>
                designTools.updateElementPosition(designTools.selectedElement!.id, {
                  y: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="property-group">
            <label>Rotación:</label>
            <input
              type="range"
              min="0"
              max="360"
              value={designTools.selectedElement.position.rotation}
              onChange={(e) =>
                designTools.updateElementPosition(designTools.selectedElement!.id, {
                  rotation: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="property-group">
            <label>Escala:</label>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={designTools.selectedElement.position.scale}
              onChange={(e) =>
                designTools.updateElementPosition(designTools.selectedElement!.id, {
                  scale: Number(e.target.value),
                })
              }
            />
          </div>
          <button onClick={() => designTools.removeElement(designTools.selectedElement!.id)} className="danger">
            Eliminar Elemento
          </button>
        </div>
      )}
    </div>
  );
}
