import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

const MAX_WIDTH = 1200;
const JPEG_QUALITY = 0.6;

async function getFileSizeKB(uri) {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return (blob.size / 1024).toFixed(1);
  } catch {
    return null;
  }
}

export function useReceiptPicker() {
  const [receiptUri, setReceiptUri] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const optimizeImage = async (asset) => {
    setIsProcessing(true);
    try {
      const originalSize = await getFileSizeKB(asset.uri);

      // Redimensionar sólo si el ancho original supera los 1200 px
      const actions =
        asset.width && asset.width > MAX_WIDTH
          ? [{ resize: { width: MAX_WIDTH } }]
          : [];

      const manipulated = await ImageManipulator.manipulateAsync(
        asset.uri,
        actions,
        {
          compress: JPEG_QUALITY,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      const optimizedSize = await getFileSizeKB(manipulated.uri);

      console.log(
        `[Comprobante] Original: ${asset.width}px (${originalSize ?? '?'} KB) -> Optimizado: ${manipulated.width}px (${optimizedSize ?? '?'} KB)`
      );

      setReceiptUri(manipulated.uri);
    } catch (error) {
      console.error('Error al optimizar la imagen:', error);
      Alert.alert('Error', 'No se pudo procesar la imagen seleccionada.');
    } finally {
      setIsProcessing(false);
    }
  };

  const launchGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      await optimizeImage(result.assets[0]);
    }
  };

  const launchCameraAfterPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(
        'Permiso de cámara denegado',
        'No tenemos acceso a la cámara. Podés habilitarlo desde la configuración del teléfono o elegir una foto desde tu galería.',
        [
          { text: 'Usar galería', onPress: launchGallery },
          { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      await optimizeImage(result.assets[0]);
    }
  };

  // Solicitud just-in-time con Pre-Permission Dialog
  const takePhoto = () => {
    Alert.alert(
      'Acceso a la cámara',
      'Necesitamos usar la cámara de tu teléfono para sacarle una foto al ticket o comprobante y adjuntarlo a este gasto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: launchCameraAfterPermission },
      ]
    );
  };

  const clearReceipt = () => {
    setReceiptUri(null);
  };

  return {
    receiptUri,
    isProcessing,
    takePhoto,
    pickFromGallery: launchGallery,
    clearReceipt,
  };
}