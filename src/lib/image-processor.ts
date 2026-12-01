import { AssetType, PlatformConfig } from '../types';

/**
 * Loads an image file into an HTMLImageElement
 */
export const loadImage = (file: File): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
};

/**
 * Helper to convert canvas to Blob
 */
const getCanvasBlob = (canvas: HTMLCanvasElement, mimeType: string): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas to Blob failed'));
      },
      mimeType,
      0.98
    );
  });
};

/**
 * Applies virtually invisible noise to increase PNG entropy and file size naturally.
 * PNG compression is highly efficient on flat colors. Adding tiny variations
 * defeats the compression, increasing file size without visible degradation.
 */
const applySubtleNoise = (canvas: HTMLCanvasElement, intensity: number) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    // Add noise to RGB channels. Leave Alpha alone to preserve transparency.
    const noise = (Math.random() - 0.5) * intensity;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));     // R
    data[i+1] = Math.min(255, Math.max(0, data[i+1] + noise)); // G
    data[i+2] = Math.min(255, Math.max(0, data[i+2] + noise)); // B
  }
  
  ctx.putImageData(imageData, 0, 0);
};

/**
 * Processes a single image: Resizes, fits to canvas, applies background, and ensures size
 */
export const processImage = async (
  img: HTMLImageElement,
  config: PlatformConfig,
  assetType: AssetType
): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  canvas.width = config.width;
  canvas.height = config.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not get canvas context');

  // 1. Determine Background
  const defaultBg = config.rules.background;
  const exceptionBg = config.rules.exceptions?.[assetType];
  const finalBg = exceptionBg || defaultBg;

  if (finalBg === 'white') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    // Transparent: Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // 2. Determine Fit Strategy
  const defaultFit = config.fit;
  const exceptionFit = config.rules.fitExceptions?.[assetType];
  const finalFit = exceptionFit || defaultFit;

  // 3. Calculate Dimensions based on Fit Strategy
  let scale: number;
  
  if (finalFit === 'cover') {
    // Cover: Scale to fill the larger dimension (Smart Crop / Full Bleed)
    scale = Math.max(
      config.width / img.width,
      config.height / img.height
    );
  } else {
    // Contain: Scale to fit within the smaller dimension (No Crop)
    scale = Math.min(
      config.width / img.width,
      config.height / img.height
    );
  }
  
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (config.width - w) / 2;
  const y = (config.height - h) / 2;

  // 4. Draw Image
  ctx.drawImage(img, x, y, w, h);

  // 5. Export and Ensure Minimum Size (100KB)
  const mimeType = config.id === 'zepto' ? 'image/jpeg' : 'image/png';
  let blob = await getCanvasBlob(canvas, mimeType);
  const MIN_SIZE = 100 * 1024; // 100 KB in bytes

  if (blob.size < MIN_SIZE) {
    let currentIntensity = 4; // Start with very subtle noise (+/- 2 on RGB)
    let attempts = 0;
    const maxAttempts = 6; // Prevent infinite loops

    while (blob.size < MIN_SIZE && attempts < maxAttempts) {
      applySubtleNoise(canvas, currentIntensity);
      blob = await getCanvasBlob(canvas, mimeType);
      currentIntensity += 3; // Gradually increase noise if still too small
      attempts++;
    }
  }

  return blob;
};
