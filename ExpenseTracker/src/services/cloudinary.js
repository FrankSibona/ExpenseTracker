import { Platform } from 'react-native';
import { File } from 'expo-file-system';

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadReceipt(imageUri, base64Data = null) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary.');
  }

  const formData = new FormData();

  if (base64Data) {
    // Cloudinary acepta la imagen como data URI en texto: evita enviar un binario
    // por FormData, que es lo que fallaba con expo/fetch en Android.
    formData.append('file', `data:image/jpeg;base64,${base64Data}`);
  } else if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
    formData.append('file', imageUri);
  } else if (Platform.OS === 'web') {
    const localResponse = await fetch(imageUri);
    const blob = await localResponse.blob();
    formData.append('file', blob, 'receipt.jpg');
  } else {
    // En Expo SDK 58 el fetch global de Android/iOS es expo/fetch (WinterCG), que no
    // acepta el objeto { uri, type, name } de React Native. Según la documentación,
    // el archivo local se envía como un File de expo-file-system (implementa Blob).
    formData.append('file', new File(imageUri));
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