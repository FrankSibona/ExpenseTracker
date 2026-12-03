import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_WIDTH = 1200;
const JPEG_QUALITY = 0.6;

// Evita que el bloqueo en segundo plano se dispare mientras está abierta la cámara o galería del sistema
let systemPickerActive = false;
export function isSystemPickerActive() {
  return systemPickerActive;
}

async function getFileSizeKB(uri) {
  try {
    const response = await fetch(uri);
    const bytes =
      typeof response.bytes === 'function'
        ? await response.bytes()
        : new Uint8Array(await response.arrayBuffer());
    return (bytes.byteLength / 1024).toFixed(1);
  } catch {
    return null;
  }
}

export function useReceiptPicker() {
  const [receiptUri, setReceiptUri] = useState(null);
  const [receiptBase64, setReceiptBase64] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const optimizeImage = async (asset) => {
    setIsProcessing(true);
    try {
      const originalSize = await getFileSizeKB(asset.uri);

      const context = ImageManipulator.manipulate(asset.uri);
      // Redimensionar sólo si el ancho original supera los 1200 px
      if (asset.width && asset.width > MAX_WIDTH) {
        context.resize({ width: MAX_WIDTH });
      }
      const rendered = await context.renderAsync();
      const manipulated = await rendered.saveAsync({
        compress: JPEG_QUALITY,
        format: SaveFormat.JPEG,
        base64: true,
      });

      const optimizedSize = await getFileSizeKB(manipulated.uri);

      console.log(
        `[Comprobante] Original: ${asset.width}px (${originalSize ?? '?'} KB) -> Optimizado: ${manipulated.width}px (${optimizedSize ?? '?'} KB)`
      );

      setReceiptUri(manipulated.uri);
      setReceiptBase64(manipulated.base64 || null);
    } catch (error) {
      console.error('Error al optimizar la imagen:', error);
      Alert.alert('Error', 'No se pudo procesar la imagen seleccionada.');
    } finally {
      setIsProcessing(false);
    }
  };

  const launchGallery = async () => {
    systemPickerActive = true;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (!result.canceled && result.assets?.length > 0) {
        await optimizeImage(result.assets[0]);
      }
    } finally {
      setTimeout(() => {
        systemPickerActive = false;
      }, 800);
    }
  };

  const showPermissionDeniedAlert = () => {
    Alert.alert(
      'Permiso de cámara denegado',
      'No tenemos acceso a la cámara. Podés habilitarlo desde la configuración de Expo Go en tu teléfono o elegir una foto desde tu galería.',
      [
        { text: 'Usar galería', onPress: launchGallery },
        { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const openCamera = async () => {
    systemPickerActive = true;
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (!result.canceled && result.assets?.length > 0) {
        await optimizeImage(result.assets[0]);
      }
    } finally {
      setTimeout(() => {
        systemPickerActive = false;
      }, 800);
    }
  };

  const takePhoto = async () => {
    const currentPermission = await ImagePicker.getCameraPermissionsAsync();

    // Si ya otorgó el permiso antes, abrir la cámara directamente
    if (currentPermission.status === 'granted') {
      await openCamera();
      return;
    }

    // Si el sistema ya no permite volver a mostrar el diálogo nativo
    if (!currentPermission.canAskAgain) {
      showPermissionDeniedAlert();
      return;
    }

    // Solicitud just-in-time con Pre-Permission Dialog
    Alert.alert(
      'Acceso a la cámara',
      'Necesitamos usar la cámara de tu teléfono para sacarle una foto al ticket o comprobante y adjuntarlo a este gasto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: async () => {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              showPermissionDeniedAlert();
              return;
            }
            await openCamera();
          },
        },
      ]
    );
  };

  const clearReceipt = () => {
    setReceiptUri(null);
    setReceiptBase64(null);
  };

  return {
    receiptUri,
    receiptBase64,
    isProcessing,
    takePhoto,
    pickFromGallery: launchGallery,
    clearReceipt,
  };
}