import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';

// Instancia global compartida para simulación de BD
export const sharedUserService = new UserService();

/**
 * Middleware para validar autenticación simple (Bearer Token).
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      detail: 'Falta cabecera Authorization o formato inválido. Debe ser Bearer <token>',
      code: 'UNAUTHORIZED'
    });
  }

  const token = authHeader.split(' ')[1];
  
  // Extraer el ID de usuario del token simulado: 'mock-session-jwt-token-for-<userId>'
  const tokenPrefix = 'mock-session-jwt-token-for-';
  if (!token.startsWith(tokenPrefix)) {
    return res.status(401).json({
      detail: 'Token de sesión inválido o expirado.',
      code: 'INVALID_TOKEN'
    });
  }

  const userId = token.replace(tokenPrefix, '');

  try {
    const user = sharedUserService.getUserById(userId);
    if (!user.isActive) {
      return res.status(403).json({
        detail: 'La cuenta de usuario se encuentra inactiva.',
        code: 'ACCOUNT_INACTIVE'
      });
    }

    // Guardar el usuario en la request (usando cast any para simplicidad)
    (req as any).user = user;
    next();
  } catch (error: any) {
    return res.status(401).json({
      detail: 'Usuario no autenticado o no existente.',
      code: 'USER_NOT_FOUND'
    });
  }
}

/**
 * Middleware para requerir roles específicos.
 */
export function requireRole(allowedRoles: ('admin' | 'user' | 'guest')[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({
        detail: 'Usuario no autenticado.',
        code: 'UNAUTHORIZED'
      });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        detail: `Acceso prohibido. Se requiere uno de los siguientes roles: ${allowedRoles.join(', ')}`,
        code: 'FORBIDDEN'
      });
    }

    next();
  };
}
