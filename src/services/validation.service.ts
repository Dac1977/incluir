// validation.service.ts
import { Platform, PermissionsAndroid } from 'react-native';
import * as Location from 'expo-location';

interface Ubicacion {
  lat: number;
  lng: number;
}

interface ValidacionUbicacion {
  valido: boolean;
  mensaje: string;
  distancia?: number;
  ubicacionActual?: Ubicacion;
  codigoError?: string;
}

const UBICACION_PRUEBA = { lat: -32.911514, lng: -68.795438 }; // Ejemplo: Buenos Aires
const DISTANCIA_MAXIMA_METROS = 50;

// Función para solicitar permisos en Android
async function solicitarPermisosAndroid() {
  if (Platform.OS === 'android') {
    const permiso = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Permiso de ubicación',
        message: 'Esta aplicación necesita acceso a tu ubicación para validar tu asistencia.',
        buttonNeutral: 'Preguntar después',
        buttonNegative: 'Cancelar',
        buttonPositive: 'Aceptar',
      }
    );
    return permiso === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true; // Para iOS, ya que usa un sistema de permisos diferente
}

// Función para calcular distancia
function calcularDistancia(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c * 1000; // Distancia en metros
}

export const validarUbicacionPaciente = async (): Promise<ValidacionUbicacion> => {
  try {
    // 1. Verificar si el módulo de ubicación está disponible
    if (!Location) {
      throw new Error('El módulo de ubicación no está disponible');
    }

    // 2. Verificar y solicitar permisos
    if (Platform.OS === 'android') {
      const tienePermisos = await solicitarPermisosAndroid();
      if (!tienePermisos) {
        return {
          valido: false,
          mensaje: 'Se requieren permisos de ubicación para continuar',
          codigoError: 'PERMISO_DENEGADO'
        };
      }
    }

    // 3. Verificar permisos de ubicación
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        valido: false,
        mensaje: 'Permiso de ubicación denegado',
        codigoError: 'PERMISO_DENEGADO'
      };
    }

    // 4. Obtener ubicación actual
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 10
    });

    // Mostrar la ubicación obtenida
    console.log('📡 Datos de GPS obtenidos:', {
      latitud: location.coords.latitude,
      longitud: location.coords.longitude,
      exactitud: `${location.coords.accuracy?.toFixed(2)} metros`,
      altitud: location.coords.altitude ? `${location.coords.altitude.toFixed(2)} m.s.n.m` : 'No disponible',
      velocidad: location.coords.speed ? `${(location.coords.speed * 3.6).toFixed(2)} km/h` : 'No disponible',
      timestamp: new Date(location.timestamp).toLocaleTimeString()
    });

    const ubicacionActual = {
      lat: location.coords.latitude,
      lng: location.coords.longitude
    };

    // 5. Calcular distancia
    const distancia = calcularDistancia(
      ubicacionActual.lat,
      ubicacionActual.lng,
      UBICACION_PRUEBA.lat,
      UBICACION_PRUEBA.lng
    );

    const estaEnRango = distancia <= DISTANCIA_MAXIMA_METROS;

    // 6. Retornar resultado
    return {
      valido: estaEnRango,
      mensaje: estaEnRango
        ? '¡Estás en la ubicación correcta!'
        : `Estás a ${Math.round(distancia)}m del punto de prueba (máx. ${DISTANCIA_MAXIMA_METROS}m)`,
      distancia: Math.round(distancia),
      ubicacionActual
    };

  } catch (error) {
    console.error('Error en validación de ubicación:', error);
    let mensajeError = 'Error al obtener la ubicación';
    let codigoError = 'ERROR_DESCONOCIDO';

    if (error instanceof Error) {
      mensajeError = error.message;
      if (error.message.includes('permission')) {
        codigoError = 'PERMISO_DENEGADO';
      } else if (error.message.includes('timeout')) {
        codigoError = 'TIEMPO_AGOTADO';
      } else if (error.message.includes('network')) {
        codigoError = 'ERROR_RED';
      }
    }

    return {
      valido: false,
      mensaje: mensajeError,
      codigoError
    };
  }
};