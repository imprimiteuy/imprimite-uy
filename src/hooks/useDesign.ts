import { useState, useCallback } from 'react';
import type { Design, DesignElement, Position, ElementStyle } from '@/types';

export function useDesign(initialDesign?: Design) {
  const [design, setDesign] = useState<Design>(
    initialDesign || {
      id: crypto.randomUUID(),
      name: 'Nuevo Diseño',
      elements: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  );

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const addElement = useCallback((element: DesignElement) => {
    setDesign((prev) => ({
      ...prev,
      elements: [...prev.elements, element],
      updatedAt: new Date(),
    }));
  }, []);

  const updateElement = useCallback((elementId: string, updates: Partial<DesignElement>) => {
    setDesign((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === elementId ? { ...el, ...updates } : el
      ),
      updatedAt: new Date(),
    }));
  }, []);

  const updateElementPosition = useCallback((elementId: string, position: Partial<Position>) => {
    setDesign((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === elementId
          ? { ...el, position: { ...el.position, ...position } }
          : el
      ),
      updatedAt: new Date(),
    }));
  }, []);

  const updateElementStyle = useCallback((elementId: string, style: Partial<ElementStyle>) => {
    setDesign((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === elementId
          ? { ...el, style: { ...el.style, ...style } }
          : el
      ),
      updatedAt: new Date(),
    }));
  }, []);

  const removeElement = useCallback((elementId: string) => {
    setDesign((prev) => ({
      ...prev,
      elements: prev.elements.filter((el) => el.id !== elementId),
      updatedAt: new Date(),
    }));
    if (selectedElementId === elementId) {
      setSelectedElementId(null);
    }
  }, [selectedElementId]);

  const selectElement = useCallback((elementId: string | null) => {
    setSelectedElementId(elementId);
  }, []);

  const clearDesign = useCallback(() => {
    setDesign((prev) => ({
      ...prev,
      elements: [],
      updatedAt: new Date(),
    }));
    setSelectedElementId(null);
  }, []);

  const selectedElement = design.elements.find((el) => el.id === selectedElementId);

  return {
    design,
    selectedElement,
    selectedElementId,
    addElement,
    updateElement,
    updateElementPosition,
    updateElementStyle,
    removeElement,
    selectElement,
    clearDesign,
  };
}
