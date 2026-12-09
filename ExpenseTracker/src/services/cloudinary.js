// Servicio para subir comprobantes a Cloudinary y generar URLs optimizadas
import { Platform } from 'react-native'; // detecta si corre en Web o móvil

// Variables de entorno de Cloudinary (definidas en .env)
const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

// Sube una imagen local (o URL) a Cloudinary y devuelve la URL pública (secure_url)
export async function uploadReceipt(imageUri) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary.');
  }

  const formData = new FormData(); // arma el cuerpo multipart para subir el archivo

  if (imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
    formData.append('file', imageUri); // si ya es una URL, la envía directo
  } else {
    // Lee los bytes del archivo local (en Expo SDK 58+ fetch requiere bytes/Blob)
    const localResponse = await fetch(imageUri);
    const fileBytes =
      typeof localResponse.bytes === 'function'
        ? await localResponse.bytes()
        : new Uint8Array(await localResponse.arrayBuffer());

    if (Platform.OS === 'web') {
      // en navegador se adjunta como Blob
      formData.append('file', new Blob([fileBytes], { type: 'image/jpeg' }), 'receipt.jpg');
    } else {
      // en móvil se adjunta con un objeto compatible con expo/fetch
      formData.append('file', {
        name: 'receipt.jpg',
        type: 'image/jpeg',
        bytes: async () => fileBytes,
      });
    }
  }

  formData.append('upload_preset', UPLOAD_PRESET); // preset sin firma configurado en Cloudinary

  // Envía la imagen por POST a la API de Cloudinary
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json(); // parsea la respuesta JSON

  if (!response.ok) {
    throw new Error(data.error?.message || 'Error al subir el comprobante a Cloudinary');
  }

  return data.secure_url; // devuelve el link HTTPS de la imagen subida
}

// Inserta transformaciones de tamaño/calidad en una URL de Cloudinary
export function getTransformedImageUrl(url, transformation) {
  if (!url || typeof url !== 'string') return null;
  if (!url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/${transformation}/`);
}

// URL liviana para miniaturas en el listado (ancho 200px)
export function getReceiptThumbnailUrl(url) {
  return getTransformedImageUrl(url, 'w_200,q_auto');
}

// URL optimizada para la pantalla de detalle y visor (ancho 800px)
export function getReceiptDetailUrl(url) {
  return getTransformedImageUrl(url, 'w_800,q_auto');
}