async function imageUrlToPngBlob(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG'));
      }, 'image/png');
    };
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = url;
  });
}

export async function copyMemeToClipboard(url) {
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      const pngBlob = await imageUrlToPngBlob(url);
      await navigator.clipboard.write([
        new window.ClipboardItem({ 'image/png': pngBlob }),
      ]);
      return 'image';
    }
  } catch {
    // Fall back to copying URL below
  }

  try {
    const absoluteUrl = new URL(url, window.location.origin).href;
    await navigator.clipboard.writeText(absoluteUrl);
    return 'url';
  } catch {
    return 'error';
  }
}
