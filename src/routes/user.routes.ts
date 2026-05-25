import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, requireRole } from '../middlewares/auth.middleware';

const router = Router();

// Rutas Públicas
router.post('/register', UserController.register);
router.post('/login', UserController.login);

// Rutas Protegidas (Cualquier usuario autenticado)
router.get('/me', authenticate, UserController.getProfile);

// Rutas de Administración Protegidas (Solo Rol: 'admin')
router.get('/', authenticate, requireRole(['admin']), UserController.listUsers);
router.get('/stats', authenticate, requireRole(['admin']), UserController.getStatistics);
router.patch('/:id/role', authenticate, requireRole(['admin']), UserController.updateRole);

export default router;
