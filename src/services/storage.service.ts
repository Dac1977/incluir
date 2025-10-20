// src/services/storage.service.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Paciente } from '../types';

const PACIENTES_KEY = '@pacientes_asignados';
const PENDING_VALIDATIONS_KEY = '@validaciones_pendientes';

// Guardar pacientes asignados
export const savePacientesLocales = async (pacientes: Paciente[]) => {
  try {
    await AsyncStorage.setItem(PACIENTES_KEY, JSON.stringify(pacientes));
  } catch (error) {
    console.error('Error guardando pacientes locales:', error);
    throw error;
  }
};

// Obtener pacientes guardados localmente
export const getPacientesLocales = async (): Promise<Paciente[]> => {
  try {
    const pacientes = await AsyncStorage.getItem(PACIENTES_KEY);
    return pacientes ? JSON.parse(pacientes) : [];
  } catch (error) {
    console.error('Error obteniendo pacientes locales:', error);
    return [];
  }
};

// Guardar validación pendiente
export const saveValidacionPendiente = async (validacion: {
  pacienteId: string;
  fecha: string;
  ubicacion: { lat: number; lng: number };
}) => {
  try {
    const pendientes = await getValidacionesPendientes();
    pendientes.push(validacion);
    await AsyncStorage.setItem(PENDING_VALIDATIONS_KEY, JSON.stringify(pendientes));
  } catch (error) {
    console.error('Error guardando validación pendiente:', error);
    throw error;
  }
};

// Obtener validaciones pendientes
export const getValidacionesPendientes = async (): Promise<
  Array<{
    pacienteId: string;
    fecha: string;
    ubicacion: { lat: number; lng: number };
  }>
> => {
  try {
    const pendientes = await AsyncStorage.getItem(PENDING_VALIDATIONS_KEY);
    return pendientes ? JSON.parse(pendientes) : [];
  } catch (error) {
    console.error('Error obteniendo validaciones pendientes:', error);
    return [];
  }
};

// Eliminar validación pendiente
export const removeValidacionPendiente = async (index: number) => {
  try {
    const pendientes = await getValidacionesPendientes();
    pendientes.splice(index, 1);
    await AsyncStorage.setItem(PENDING_VALIDATIONS_KEY, JSON.stringify(pendientes));
  } catch (error) {
    console.error('Error eliminando validación pendiente:', error);
    throw error;
  }
};

