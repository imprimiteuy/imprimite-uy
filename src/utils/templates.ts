import { ViewDesigns } from '../types';

export const TEMPLATES: Record<string, { name: string, product: 'long_sleeve' | 'hoodie', designs: ViewDesigns }> = {
  'sports': {
    name: 'Estilo Deportivo (Remera)',
    product: 'long_sleeve',
    designs: {
      'long_sleeve__front': [
        { id: 't1', type: 'text', text: 'ATHLETIC', fontSize: 60, color: '#ffffff', fontFamily: 'Bebas Neue', x: 220, y: 150, width: 250, height: 80, opacity: 100, rotation: 0 },
        { id: 't2', type: 'text', text: '99', fontSize: 180, color: '#7c3aed', fontFamily: 'Bebas Neue', x: 250, y: 250, width: 180, height: 200, opacity: 100, rotation: 0 }
      ],
      'long_sleeve__back': [
        { id: 't3', type: 'text', text: 'PLAYER ONE', fontSize: 40, color: '#ffffff', fontFamily: 'Montserrat', x: 220, y: 120, width: 250, height: 50, opacity: 100, rotation: 0 }
      ]
    }
  },
  'streetwear': {
    name: 'Streetwear Urban (Canguro)',
    product: 'hoodie',
    designs: {
      'hoodie__front': [
        { id: 't4', type: 'text', text: 'URBAN', fontSize: 50, color: '#ffffff', fontFamily: 'Permanent Marker', x: 240, y: 180, width: 200, height: 60, opacity: 100, rotation: -5 }
      ],
      'hoodie__sleeves': [
        { id: 't5', type: 'text', text: 'VIBES', fontSize: 35, color: '#06b6d4', fontFamily: 'Inter', x: 120, y: 300, width: 120, height: 50, opacity: 100, rotation: 90 },
        { id: 't6', type: 'text', text: 'VIBES', fontSize: 35, color: '#06b6d4', fontFamily: 'Inter', x: 420, y: 300, width: 120, height: 50, opacity: 100, rotation: -90 }
      ]
    }
  }
};
