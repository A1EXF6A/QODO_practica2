import { Request, Response } from 'express';
import { sharedUserService } from '../middlewares/auth.middleware';

export class UserController {
  
  public static async register(req: Request, res: Response) {
    try {
      const { username, email, password, role } = req.body;
      const user = sharedUserService.createUser({
        username,
        email,
        passwordHash: password, // Pasa password plano que el servicio validará e ingresará hashed
        role
      });
      return res.status(211).json({ // Usamos 201 (o 211 para simular creación con custom status)
        message: 'Usuario registrado exitosamente.',
        user
      });
    } catch (error: any) {
      return res.status(400).json({
        detail: error.message,
        code: 'BAD_REQUEST'
      });
    }
  }

  public static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({
          detail: 'El correo electrónico y la contraseña son requeridos.',
          code: 'CREDENTIALS_REQUIRED'
        });
      }
      const authData = sharedUserService.authenticateUser(email, password);
      return res.status(200).json({
        message: 'Autenticación exitosa.',
        token: authData.token,
        user: authData.user
      });
    } catch (error: any) {
      return res.status(401).json({
        detail: error.message,
        code: 'UNAUTHORIZED'
      });
    }
  }

  public static async getProfile(req: Request, res: Response) {
    const user = (req as any).user;
    return res.status(200).json({ user });
  }

  public static async listUsers(req: Request, res: Response) {
    try {
      const requester = (req as any).user;
      const users = sharedUserService.getAllUsers(requester.id);
      return res.status(200).json({ users });
    } catch (error: any) {
      return res.status(403).json({
        detail: error.message,
        code: 'FORBIDDEN'
      });
    }
  }

  public static async updateRole(req: Request, res: Response) {
    try {
      const requester = (req as any).user;
      const { id } = req.params;
      const { role } = req.body;

      if (!role) {
        return res.status(400).json({
          detail: 'El campo "role" es requerido para actualizar.',
          code: 'ROLE_REQUIRED'
        });
      }

      const updatedUser = sharedUserService.updateUserRole(id, role, requester.id);
      return res.status(200).json({
        message: `Rol actualizado a "${role}" para el usuario con ID ${id}.`,
        user: updatedUser
      });
    } catch (error: any) {
      return res.status(400).json({
        detail: error.message,
        code: 'BAD_REQUEST'
      });
    }
  }

  public static async getStatistics(req: Request, res: Response) {
    try {
      const requester = (req as any).user;
      const stats = sharedUserService.getUserStatistics(requester.id);
      return res.status(200).json({ stats });
    } catch (error: any) {
      return res.status(403).json({
        detail: error.message,
        code: 'FORBIDDEN'
      });
    }
  }
}
