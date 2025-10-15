import { Router } from 'express';
import { login, verifyToken, register } from '../controllers/auth.controller';

const router = Router();

// Ruta para iniciar sesión
router.post('/login', login);

// Ruta para registrar usuario
router.post('/register', register);

// Ruta para verificar el token
router.get('/verify', verifyToken);

export default router;
