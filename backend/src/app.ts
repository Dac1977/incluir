// src/app.ts
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth.routes';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const prisma = new PrismaClient();
const app = express();

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:19006',  // Para Expo Web
    'exp://192.168.100.23:8081',  // Para Expo Go en Android
    /.*\.exp\.expo\.dev$/  // Para Expo Go en iOS
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
// Middleware para logging de peticiones
app.use((req, res, next) => {
  console.log(`\n=== Nueva petición ${new Date().toISOString()} ===`);
  console.log(`Método: ${req.method}`);
  console.log(`URL: ${req.url}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('==============================\n');
  next();
});

// Rutas
app.use('/api/auth', authRoutes);

// Ruta de prueba para verificar que el servidor funciona
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    rutas: [
      'GET /api/test',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/auth/verify'
    ]
  });
});

// Manejador de rutas no encontradas con más información
app.use((req, res) => {
  console.log(`🔍 Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({
    message: 'Ruta no encontrada',
    path: req.path,
    method: req.method,
    availableRoutes: [
      'GET /api/test',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/auth/verify'
    ]
  });
});

// Manejador de errores global
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Algo salió mal en el servidor' });
});

// Iniciar servidor
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`🌍 Accesible desde tu red local en: http://${process.env.HOST || '192.168.100.23'}:${PORT}`);
  console.log(`📋 Rutas disponibles:`);
  console.log(`   GET  /api/test`);
  console.log(`   POST /api/auth/login`);
  console.log(`   POST /api/auth/register`);
  console.log(`   GET  /api/auth/verify`);
});

export default app;