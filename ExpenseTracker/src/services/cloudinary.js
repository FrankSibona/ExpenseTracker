import { Platform } from 'react-native';

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadReceipt(imageUri) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary.');
  }

  const formData = new FormData();

  if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
    formData.append('file', imageUri);
  } else {
    // En Expo SDK 58+, global fetch usa expo/fetch (WinterCG), que no admite { uri, type, name }
    // sino un objeto compatible con File/Blob que provea sus bytes.
    const localResponse = await fetch(imageUri);
    const fileBytes =
      typeof localResponse.bytes === 'function'
        ? await localResponse.bytes()
        : new Uint8Array(await localResponse.arrayBuffer());

    if (Platform.OS === 'web') {
      formData.append('file', new Blob([fileBytes], { type: 'image/jpeg' }), 'receipt.jpg');
    } else {
      formData.append('file', {
        name: 'receipt.jpg',
        type: 'image/jpeg',
        bytes: async () => fileBytes,
      });
    }
  }

  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Error al subir el comprobante a Cloudinary');
  }

  return data.secure_url;
}

export function getTransformedImageUrl(url, transformation) {
  if (!url || typeof url !== 'string') return null;
  if (!url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/${transformation}/`);
}

export function getReceiptThumbnailUrl(url) {
  return getTransformedImageUrl(url, 'w_200,q_auto');
}

export function getReceiptDetailUrl(url) {
  return getTransformedImageUrl(url, 'w_800,q_auto');
}