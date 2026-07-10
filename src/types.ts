export type ProductType = 'long_sleeve' | 'hoodie';
export type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve' | 'sleeves';

export type LayerType = 'image' | 'text';

export interface BaseLayer {
  id: string;
  type: LayerType;
  x: number;
  y: number;
  width: number | string;
  height: number | string;
  opacity: number;
  rotation: number;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  url: string;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontSize: number;
  color: string;
  fontFamily?: string;
}

export type DesignLayer = ImageLayer | TextLayer;

// Map of viewKey -> DesignLayer[]
export type ViewDesignsMap = Record<string, DesignLayer[]>;
export const ViewDesigns: ViewDesignsMap = {} as ViewDesignsMap;
