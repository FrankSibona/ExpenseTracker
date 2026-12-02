const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadReceipt(imageUri) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary.');
  }

  const formData = new FormData();

  // Si es una URL de prueba (http/https) se envía como string;
  // si es una foto del teléfono (file://) se envía el objeto con uri, type y name.
  const fileData = imageUri.startsWith('http')
    ? imageUri
    : {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'receipt.jpg',
      };

  formData.append('file', fileData);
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