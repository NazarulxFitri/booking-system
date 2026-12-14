export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  );
}

/**
 * Compresses an image in the browser as a fallback when Cloudinary env vars
 * are not configured yet (demo/local preview mode).
 */
async function compressImageToDataUrl(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, 0.82));
      };
      img.onerror = () => reject(new Error('Failed to load image for preview.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export interface UploadResult {
  url: string;
  provider: 'cloudinary' | 'local-preview';
}

export async function uploadImage(file: File): Promise<UploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const folder = process.env.NEXT_PUBLIC_CLOUDINARY_FOLDER;

  if (cloudName && uploadPreset) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    if (folder) {
      formData.append('folder', folder);
    }

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!res.ok) {
      let detail = res.statusText;
      try {
        const parsed = (await res.json()) as { error?: { message?: string } };
        if (parsed.error?.message) detail = parsed.error.message;
      } catch {
        // ignore JSON parse errors
      }
      if (detail.toLowerCase().includes('upload preset not found')) {
        throw new Error(
          `Cloudinary upload preset "${uploadPreset}" was not found for cloud "${cloudName}". Check Cloudinary Settings -> Upload -> Upload presets and ensure it is saved as Unsigned.`
        );
      }
      throw new Error(`Cloudinary upload failed: ${detail}`);
    }

    const data = (await res.json()) as { secure_url?: string };
    if (!data.secure_url) {
      throw new Error('Cloudinary did not return an image URL.');
    }

    return { url: data.secure_url, provider: 'cloudinary' };
  }

  // Fallback for local demo mode before Cloudinary credentials are set
  const dataUrl = await compressImageToDataUrl(file);
  return { url: dataUrl, provider: 'local-preview' };
}
