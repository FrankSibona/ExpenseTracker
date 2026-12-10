// hook personalizado para sacar fotos y elegir fotos desde la galeria 
// - optimiza la imagen
// - permite sacar fotos y elegir fotos desde la galeria
import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// maximo de ancho y de calidad para la imagen
const MAX_WIDTH = 1200;
const JPEG_QUALITY = 0.6;

// Evita que el bloqueo en segundo plano se dispare mientras está abierta la cámara o galería del sistema
let systemPickerActive = false;
export function isSystemPickerActive() {
  return systemPickerActive;
}

// hook para manejar la logica de sacar fotos y elegir fotos desde la galeria
export function useReceiptPicker() {
  const [receiptUri, setReceiptUri] = useState(null); // URI de la imagen
  const [receiptBase64, setReceiptBase64] = useState(null); // imagen en base64
  const [isProcessing, setIsProcessing] = useState(false); // si la imagen se esta procesando

  // funcion para optimizar la imagen, recibe objeto con uri y width de la foto 
  const optimizeImage = async (asset) => {
    setIsProcessing(true); // activa el estado de carga
    try {
      // intenta abrir la imagen original
      const context = ImageManipulator.manipulate(asset.uri);
      // Redimensionar sólo si el ancho original supera los 1200 px
      if (asset.width && asset.width > MAX_WIDTH) {
        context.resize({ width: MAX_WIDTH });
      }
      const rendered = await context.renderAsync(); // aplica la transformacion
      // se guarda la imagen en JPEG, comprimida y en base64
      const manipulated = await rendered.saveAsync({
        compress: JPEG_QUALITY,
        format: SaveFormat.JPEG,
        base64: true,
      });

      setReceiptUri(manipulated.uri); // Guarda en el estado la nueva URI local de la foto
      setReceiptBase64(manipulated.base64 || null); // Guarda el texto Base64 en el estado
    } catch (error) {
      console.error('Error al optimizar la imagen:', error);
      Alert.alert('Error', 'No se pudo procesar la imagen seleccionada.');
    } finally {
      setIsProcessing(false); // se ejecuta siempre
    }
  };

  // funcion para abrir la galeria del celu
  const launchGallery = async () => {
    systemPickerActive = true; // avisa q se abrio la galeria para q no se bloquee la app
    try {
      // en la galeria te permite elegir solo imagenes
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      // si se selecciono una foto
      if (!result.canceled && result.assets?.length > 0) {
        await optimizeImage(result.assets[0]); // se optimiza
      }
    } finally { // si se selecciona o no, da un tiempo para volver sin que la app se bloquee
      setTimeout(() => {
        systemPickerActive = false;
      }, 1500);
    }
  };

  const showPermissionDeniedAlert = () => {
    Alert.alert(
      'Permiso de cámara denegado',
      'No tenemos acceso a la cámara. Podés habilitarlo desde la configuración en tu teléfono o elegir una foto desde tu galería.',
      [
        { text: 'Usar galería', onPress: launchGallery },
        { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  // funcion para abrir la camara
  const openCamera = async () => {
    systemPickerActive = true; // avisa q se abrio la camara para q no se bloquee la app
    try {
      // abre la camara para sacar la foto
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      // si el ususario saco la foto
      if (!result.canceled && result.assets?.length > 0) {
        await optimizeImage(result.assets[0]); // se optimiza
      }
    } finally { // al final, no importa el resultado, se le da un tiempo para que la app se bloquee
      setTimeout(() => {
        systemPickerActive = false;
      }, 1500);
    }
  };

  // Verifica permisos de cámara y abre la cámara si corresponde
  const takePhoto = async () => {
    const currentPermission = await ImagePicker.getCameraPermissionsAsync();

    // Si ya tiene permiso, abre la cámara directamente
    if (currentPermission.status === 'granted') {
      await openCamera();
      return;
    }

    // Si el permiso fue bloqueado y no se puede volver a pedir, ofrece ir a Ajustes o Galería
    if (!currentPermission.canAskAgain) {
      showPermissionDeniedAlert();
      return;
    }

    // Muestra un aviso previo explicando para qué se usa la cámara antes del diálogo del sistema
    Alert.alert(
      'Acceso a la cámara',
      'Necesitamos usar la cámara de tu teléfono para sacarle una foto al ticket o comprobante y adjuntarlo a este gasto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          onPress: async () => {
            // Pide el permiso nativo del sistema operativo
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              showPermissionDeniedAlert();
              return;
            }
            // Si el usuario acepta, abre la cámara
            await openCamera();
          },
        },
      ]
    );
  };

  // funcion para borrar la imagen
  const clearReceipt = () => {
    setReceiptUri(null);
    setReceiptBase64(null);
  };

  // devuelve los valores
  return {
    receiptUri,
    receiptBase64,
    isProcessing,
    takePhoto,
    pickFromGallery: launchGallery,
    clearReceipt,
  };
}