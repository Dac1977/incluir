// src/routes/paciente.routes.ts
import { Router } from 'express';
import { getPacientes, createPaciente } from '../controllers/paciente.controller';

const router = Router();

// Definir rutas
router.get('/', getPacientes);
router.post('/', createPaciente);

export default router;