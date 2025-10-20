export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface Service {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'validated' | 'rejected';
    userId: string;
    createdAt: string;
  }

  export interface Paciente {
    id: string;
    nombre: string;
    apellido: string;
    cedula: string;
    telefono: string;
    email: string;
    createdAt: string;
    updatedAt: string;
    ubicacion: {
      lat: number;
      lng: number;
    };
  }

  export interface ValidacionUbicacion {
    valido: boolean;
    mensaje: string;
    distancia?: number;
  }