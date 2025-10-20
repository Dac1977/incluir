import { Alert } from 'react-native';
// import { API_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

type LoginCredentials = {
  email: string;
  password: string;
};

type RegisterCredentials = {
  nombre: string;
  email: string;
  password: string;
};

type User = {
  id: number;
  email: string;
  nombre: string;
  rol: string;
};

type AuthResponse = {
  user: User;
  token: string;
};
const API_URL = 'http://192.168.100.23:3000';
export const login = async ({ email, password }: LoginCredentials): Promise<AuthResponse> => {
  try {
    console.log('Iniciando sesión con credenciales:', { email, password });
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    console.log('Response status:', response.status);
    console.log('Response url:', response.url);

    const data = await response.json();
    console.log('Response data:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Error al iniciar sesión');
    }

    // Guardar el token en AsyncStorage
    if (data.token) {
      await AsyncStorage.setItem('@auth_token', data.token);
      await AsyncStorage.setItem('@user', JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    console.error('Error en login:', error);
    throw error;
  }
};

export const register = async ({ nombre, email, password }: RegisterCredentials): Promise<AuthResponse> => {
  try {
    console.log('Registrando usuario con credenciales:', { nombre, email, password });
    const url = `${API_URL}/api/auth/register`;
    console.log('URL completa:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nombre, email, password }),
    });

    console.log('Response status:', response.status);
    console.log('Response url:', response.url);

    const data = await response.json();
    console.log('Response data:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Error al crear la cuenta');
    }

    // Guardar el token en AsyncStorage
    if (data.token) {
      await AsyncStorage.setItem('@auth_token', data.token);
      await AsyncStorage.setItem('@user', JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    console.error('Error en registro:', error);
    throw error;
  }
};

export const verifyToken = async (): Promise<User | null> => {
  try {
    const token = await AsyncStorage.getItem('@auth_token');

    if (!token) {
      return null;
    }

    const response = await fetch(`${API_URL}/api/auth/verify`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      await AsyncStorage.removeItem('@auth_token');
      await AsyncStorage.removeItem('@user');
      return null;
    }

    return data.user;
  } catch (error) {
    console.error('Error al verificar token:', error);
    await AsyncStorage.removeItem('@auth_token');
    await AsyncStorage.removeItem('@user');
    return null;
  }
};

export const logout = async (): Promise<void> => {
  try {
    console.log('Cerrando sesión');
    await AsyncStorage.removeItem('@auth_token');
    await AsyncStorage.removeItem('@user');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    throw error;
  }
};
