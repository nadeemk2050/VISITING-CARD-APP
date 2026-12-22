import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Renders a DOM node to a high-DPI PNG data URL using html-to-image.
 * Falls back to skipFonts: true if cross-origin stylesheet rules prevent embedding fonts.
 * Uses native SVG foreignObject so Tailwind v4 oklch()/color-mix(), radial gradients,
 * 3D text shadows, metallic clip-text, and CSS 3D transforms all render properly.
 */
export async function captureElementToPng(
  element: HTMLElement,
  pixelRatio = 3
): Promise<string> {
  const baseOptions = {
    pixelRatio,
    cacheBust: true,
    backgroundColor: undefined as string | undefined,
  };

  try {
    return await toPng(element, baseOptions);
  } catch (firstErr) {
    console.warn('Retrying PNG export without external font embedding:', firstErr);
    return await toPng(element, { ...baseOptions, skipFonts: true });
  }
}

export async function exportElementAsPng(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const dataUrl = await captureElementToPng(element, 3);
  triggerDownload(dataUrl, filename);
}

export async function exportElementAsPdf(
  element: HTMLElement,
  filename: string,
  orientation: 'landscape' | 'portrait',
  is3DShowcase = false
): Promise<void> {
  const dataUrl = await captureElementToPng(element, 3);

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load rendered card image for PDF'));
    img.src = dataUrl;
  });

  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const isLandscapeImage = aspect >= 1;

  const pdf = new jsPDF({
    orientation: is3DShowcase
      ? isLandscapeImage
        ? 'landscape'
        : 'portrait'
      : orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  // Compute crisp centered dimensions preserving exact captured aspect ratio
  let drawW: number;
  let drawH: number;
  if (is3DShowcase) {
    const maxW = pageW - 28;
    const maxH = pageH - 28;
    drawW = maxW;
    drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }
  } else {
    // Standard business card ratio scaled up cleanly on A4
    const targetW = orientation === 'portrait' ? 88 : 155;
    drawW = targetW;
    drawH = drawW / aspect;
    if (drawH > pageH - 30) {
      drawH = pageH - 30;
      drawW = drawH * aspect;
    }
  }

  const x = (pageW - drawW) / 2;
  const y = (pageH - drawH) / 2;

  pdf.addImage(dataUrl, 'PNG', x, y, drawW, drawH);
  pdf.save(filename);
}
