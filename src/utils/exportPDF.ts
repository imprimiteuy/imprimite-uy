import jsPDF from 'jspdf';
import type { ViewDesigns, ImageLayer, TextLayer } from '../types';

// ─── Coordinate system ────────────────────────────────────────────────────────
// Screen canvas container: max-w-2xl = 672px × 672px (aspect-square)
// Print area (CSS): w-1/3 = 224px wide, h-[60%] = 403.2px tall, centered
const SCREEN_CONTAINER = 672;
const PRINT_AREA_W = SCREEN_CONTAINER / 3;            // 224px
const PRINT_AREA_H = SCREEN_CONTAINER * 0.6;          // 403.2px
const PRINT_AREA_LEFT = (SCREEN_CONTAINER - PRINT_AREA_W) / 2;  // 224px
const PRINT_AREA_TOP  = (SCREEN_CONTAINER - PRINT_AREA_H) / 2;  // 134.4px

// Scale up to ~300 DPI for print
// At 6x scale: 672 * 6 = 4032px ≈ 34cm @ 300dpi — great for garment printing
const SCALE = 6;
const PDF_PX = SCREEN_CONTAINER * SCALE; // 4032px square canvas

const VIEW_LABELS: Record<string, string> = {
  front: 'Frente',
  back: 'Espalda',
  left_sleeve: 'Manga Izquierda',
  right_sleeve: 'Manga Derecha',
  sleeves: 'Mangas',
};

const PRODUCT_LABELS: Record<string, string> = {
  long_sleeve: 'Remera Manga Larga',
  hoodie: 'Buzo Canguro (Hoodie)',
};

function getMockupUrl(product: string, view: string): string {
  if (product === 'hoodie') {
    if (view === 'front')  return '/mockups/hoodie_front.png';
    if (view === 'back')   return '/mockups/hoodie_back.png';
    return '/mockups/hoodie_side.png';
  }
  if (view === 'front')        return '/mockups/ls_front.png';
  if (view === 'back')         return '/mockups/ls_back.png';
  if (view === 'left_sleeve')  return '/mockups/ls_left.png';
  if (view === 'right_sleeve') return '/mockups/ls_left.png'; // mirrored via CSS but same file
  return '/mockups/ls_front.png';
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function exportDesignPDF(
  viewDesigns: ViewDesigns,
  selectedProduct: string
): Promise<void> {
  // Collect views with at least one design layer for the current product
  const viewEntries = Object.entries(viewDesigns).filter(
    ([key, layers]) => key.startsWith(`${selectedProduct}__`) && layers?.length > 0
  );

  if (viewEntries.length === 0) {
    alert('No hay diseños para exportar. Agrega al menos un elemento en alguna vista.');
    return;
  }

  // Square PDF page — same aspect ratio as the mockup images
  const PAGE_MM = 200; // 200mm × 200mm per page
  const HEADER_MM = 18;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [PAGE_MM, PAGE_MM + HEADER_MM],
  });

  let firstPage = true;

  for (const [viewKey, layers] of viewEntries) {
    if (!firstPage) pdf.addPage();
    firstPage = false;

    const view = viewKey.replace(`${selectedProduct}__`, '');
    const viewLabel = VIEW_LABELS[view] || view;
    const productLabel = PRODUCT_LABELS[selectedProduct] || selectedProduct;
    const isRightSleeve = view === 'right_sleeve';

    // ── Header ──────────────────────────────────────────────────────────
    pdf.setFillColor(19, 19, 26);
    pdf.rect(0, 0, PAGE_MM, HEADER_MM, 'F');
    pdf.setFontSize(13);
    pdf.setTextColor(210, 187, 255);
    pdf.text('Imprimite.uy', 8, 8);
    pdf.setFontSize(9);
    pdf.setTextColor(200, 200, 220);
    pdf.text(`${productLabel}  —  ${viewLabel}`, 55, 8);
    pdf.setFontSize(7);
    pdf.setTextColor(130, 130, 160);
    pdf.text(
      `Resolución: ~300 DPI  |  Escala 6x  |  ${new Date().toLocaleDateString('es-UY')}`,
      8, 15
    );

    // ── Render to off-screen high-res canvas ────────────────────────────
    const canvas = document.createElement('canvas');
    canvas.width  = PDF_PX;
    canvas.height = PDF_PX;
    const ctx = canvas.getContext('2d')!;

    // 1) Draw product mockup as background
    const mockupUrl = getMockupUrl(selectedProduct, view);
    try {
      const mockupImg = await loadImage(mockupUrl);
      ctx.save();
      if (isRightSleeve) {
        // Mirror horizontally (same as CSS -scale-x-100)
        ctx.translate(PDF_PX, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(mockupImg, 0, 0, PDF_PX, PDF_PX);
      ctx.restore();
    } catch {
      // If mockup fails to load, just use a light gray background
      ctx.fillStyle = '#e8e8f0';
      ctx.fillRect(0, 0, PDF_PX, PDF_PX);
    }

    // 2) Draw print area guide on top of mockup (we use static SCALE here since it's mockup-relative)
    ctx.save();
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.6)';
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 10]);
    if (view === 'sleeves') {
      const w = SCREEN_CONTAINER * 0.25;
      const h = SCREEN_CONTAINER * 0.6;
      const top = SCREEN_CONTAINER * 0.2;
      const left1 = SCREEN_CONTAINER * 0.15;
      const left2 = SCREEN_CONTAINER * 0.6;
      ctx.strokeRect(left1 * SCALE, top * SCALE, w * SCALE, h * SCALE);
      ctx.strokeRect(left2 * SCALE, top * SCALE, w * SCALE, h * SCALE);
    } else {
      ctx.strokeRect(
        PRINT_AREA_LEFT * SCALE,
        PRINT_AREA_TOP  * SCALE,
        PRINT_AREA_W    * SCALE,
        PRINT_AREA_H    * SCALE
      );
    }
    ctx.restore();

    // Read dynamic container size from DOM to calculate real scale
    const container = document.querySelector('[data-canvas-container="true"]');
    const containerW = container ? container.clientWidth : SCREEN_CONTAINER;
    const dynamicScale = PDF_PX / containerW;

    // 3) Draw each design layer at high resolution
    for (const layer of layers) {
      const lw = (typeof layer.width  === 'string' ? parseFloat(layer.width)  : layer.width)  * dynamicScale;
      const lh = (typeof layer.height === 'string' ? parseFloat(layer.height) : layer.height) * dynamicScale;

      // Layer x/y are relative to the canvas container
      const absX = layer.x * dynamicScale;
      const absY = layer.y * dynamicScale;

      const cx = absX + lw / 2;
      const cy = absY + lh / 2;
      const rotation = ((layer.rotation ?? 0) * Math.PI) / 180;

      ctx.save();
      ctx.globalAlpha = layer.opacity / 100;
      ctx.translate(cx, cy);
      ctx.rotate(rotation);

      if (layer.type === 'image') {
        const img = await loadImage((layer as ImageLayer).url);
        ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh);
      } else {
        const tl = layer as TextLayer;
        const fontPx = tl.fontSize * dynamicScale;
        const fontFam = tl.fontFamily || 'Montserrat';
        ctx.font = `800 ${fontPx}px "${fontFam}", Arial, sans-serif`;
        ctx.fillStyle = tl.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lines = tl.text.split('\n');
        const lineH = fontPx * 1.3;
        const startY = -(lines.length - 1) * lineH / 2;
        lines.forEach((line, i) => ctx.fillText(line, 0, startY + i * lineH));
      }

      ctx.restore();
    }

    // 4) Add canvas image to PDF page (below header)
    const imgData = canvas.toDataURL('image/jpeg', 0.97);
    pdf.addImage(imgData, 'JPEG', 0, HEADER_MM, PAGE_MM, PAGE_MM);

    // Footer
    pdf.setFontSize(6.5);
    pdf.setTextColor(100, 100, 130);
    pdf.text(
      `SubliPrint Studio | imprimite.uy  —  Vista: ${viewLabel}  —  Pág. ${viewEntries.indexOf([viewKey, layers]) + 1} / ${viewEntries.length}`,
      8,
      HEADER_MM + PAGE_MM - 3
    );
  }

  // ─── Add Isolated Clean Resources Pages ───────────────────────────────
  const allLayers = viewEntries.flatMap(([_key, layers]) => layers);
  const uniqueImages = new Map<string, ImageLayer>();
  const uniqueTexts = new Map<string, TextLayer>();

  for (const layer of allLayers) {
    if (layer.type === 'image') {
      const imgLayer = layer as ImageLayer;
      if (!uniqueImages.has(imgLayer.url)) {
        uniqueImages.set(imgLayer.url, imgLayer);
      }
    } else if (layer.type === 'text') {
      const txtLayer = layer as TextLayer;
      const key = `${txtLayer.text}-${txtLayer.color}`;
      if (!uniqueTexts.has(key)) {
        uniqueTexts.set(key, txtLayer);
      }
    }
  }

  const resourceCount = uniqueImages.size + uniqueTexts.size;
  let resourceIndex = 1;

  const drawResourceHeader = (title: string) => {
    pdf.addPage();
    // Header background
    pdf.setFillColor(19, 19, 26);
    pdf.rect(0, 0, PAGE_MM, HEADER_MM, 'F');
    // Content background (light gray to contrast white resources)
    pdf.setFillColor(235, 235, 240);
    pdf.rect(0, HEADER_MM, PAGE_MM, PAGE_MM, 'F');
    // Draw a subtle grid for better contrast with any color
    pdf.setDrawColor(220, 220, 225);
    pdf.setLineWidth(0.5);
    for (let i = 10; i < PAGE_MM; i += 10) {
      pdf.line(i, HEADER_MM, i, HEADER_MM + PAGE_MM); // vertical
      pdf.line(0, HEADER_MM + i, PAGE_MM, HEADER_MM + i); // horizontal
    }
    
    // Header Text
    pdf.setFontSize(13);
    pdf.setTextColor(210, 187, 255);
    pdf.text('Imprimite.uy - Recurso Original (Imprimible)', 8, 8);
    pdf.setFontSize(9);
    pdf.setTextColor(200, 200, 220);
    pdf.text(`Recurso ${resourceIndex} de ${resourceCount} — ${title}`, 95, 8);
    resourceIndex++;
  };

  for (const imgLayer of uniqueImages.values()) {
    drawResourceHeader('Imagen Subida');
    try {
      const img = await loadImage(imgLayer.url);
      const maxW = PAGE_MM - 20;
      const maxH = PAGE_MM - 20;
      const ratio = Math.min(maxW / img.width, maxH / img.height);
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;
      const drawX = (PAGE_MM - drawW) / 2;
      const drawY = HEADER_MM + (PAGE_MM - drawH) / 2;
      
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imgData = canvas.toDataURL('image/png'); 
      pdf.addImage(imgData, 'PNG', drawX, drawY, drawW, drawH);
    } catch (e) {
      console.error('Failed to load resource image', e);
    }
  }

  for (const txtLayer of uniqueTexts.values()) {
    drawResourceHeader('Texto Personalizado');
    
    const canvas = document.createElement('canvas');
    canvas.width = 2000;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d')!;
    const fontFam = txtLayer.fontFamily || 'Montserrat';
    ctx.font = `800 150px "${fontFam}", Arial, sans-serif`;
    ctx.fillStyle = txtLayer.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const lines = txtLayer.text.split('\n');
    const lineH = 150 * 1.3;
    const startY = canvas.height / 2 - (lines.length - 1) * lineH / 2;
    lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, startY + i * lineH));

    const imgData = canvas.toDataURL('image/png');
    const drawW = PAGE_MM - 20;
    const drawH = (canvas.height / canvas.width) * drawW;
    const drawX = 10;
    const drawY = HEADER_MM + (PAGE_MM - drawH) / 2;
    pdf.addImage(imgData, 'PNG', drawX, drawY, drawW, drawH);
  }

  pdf.save(`imprimite-${selectedProduct}-${Date.now()}.pdf`);
}
