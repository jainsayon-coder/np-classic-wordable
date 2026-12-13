const MAX_IMAGE_DATA_URL_LENGTH = 850_000;

export function formatInrPrice(price: number): string {
  if (!Number.isFinite(price)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image file.'));
    img.src = src;
  });
}

export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is unavailable in this browser.');
    }

    let maxDim = 1080;
    let result = '';

    for (let scaleAttempt = 0; scaleAttempt < 4; scaleAttempt++) {
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
      const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

      canvas.width = targetWidth;
      canvas.height = targetHeight;
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      for (const quality of [0.84, 0.72, 0.6, 0.48]) {
        const candidate = canvas.toDataURL('image/jpeg', quality);
        if (candidate.length <= MAX_IMAGE_DATA_URL_LENGTH) {
          result = candidate;
          break;
        }
      }

      if (result) break;
      maxDim = Math.round(maxDim * 0.72);
    }

    if (!result) {
      throw new Error('Image is too large to store. Please try a smaller photo.');
    }

    return result;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
