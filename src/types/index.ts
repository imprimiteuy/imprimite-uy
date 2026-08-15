export interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  imageUrl: string;
  category: ProductCategory;
}

export type ProductCategory = 'clothing' | 'accessories' | 'home' | 'tech';

export interface CustomizationOption {
  id: string;
  name: string;
  type: 'color' | 'text' | 'image' | 'size';
  required: boolean;
  priceModifier: number;
  choices?: Choice[];
}

export interface Choice {
  id: string;
  label: string;
  value: string;
  priceModifier?: number;
  imageUrl?: string;
}

export interface CustomizedProduct {
  productId: string;
  selectedOptions: Record<string, string>;
  totalPrice: number;
  previewUrl?: string;
}

export interface Design {
  id: string;
  name: string;
  elements: DesignElement[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DesignElement {
  id: string;
  type: 'text' | 'image' | 'shape';
  content: string;
  position: Position;
  style: ElementStyle;
}

export interface Position {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export interface ElementStyle {
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  opacity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  savedDesigns: string[];
}

export interface CartItem {
  id: string;
  customizedProduct: CustomizedProduct;
  quantity: number;
}
