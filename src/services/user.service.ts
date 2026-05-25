import { validateEmail, validatePassword } from '../utils/validators';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user' | 'guest';
  isActive: boolean;
  createdAt: Date;
}

export type UserWithoutPassword = Omit<User, 'passwordHash'>;

export class UserService {
  private users: User[] = [];

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Inicializar algunos usuarios por defecto
    this.users = [
      {
        id: 'usr-admin-1',
        username: 'Admin Master',
        email: 'admin@system.com',
        passwordHash: this.hashPassword('AdminPass123!'),
        role: 'admin',
        isActive: true,
        createdAt: new Date('2026-01-01')
      },
      {
        id: 'usr-user-1',
        username: 'Juan Perez',
        email: 'juan.perez@gmail.com',
        passwordHash: this.hashPassword('UserPass123!'),
        role: 'user',
        isActive: true,
        createdAt: new Date('2026-03-15')
      },
      {
        id: 'usr-guest-1',
        username: 'Invitado Temporal',
        email: 'invitado@guest.com',
        passwordHash: this.hashPassword('GuestPass123!'),
        role: 'guest',
        isActive: false,
        createdAt: new Date('2026-05-01')
      }
    ];
  }

  private hashPassword(password: string): string {
    // Simulación simple de hashing con sal para fines demostrativos
    return Buffer.from(password + '_secure_salt').toString('base64');
  }

  public getAllUsers(requesterId: string): UserWithoutPassword[] {
    const requester = this.users.find(u => u.id === requesterId);
    if (!requester || requester.role !== 'admin') {
      throw new Error('Acceso denegado. Se requieren permisos de administrador.');
    }
    return this.users.map(({ passwordHash, ...user }) => user);
  }

  public getUserById(userId: string): UserWithoutPassword {
    const user = this.users.find(u => u.id === userId);
    if (!user) {
      throw new Error(`El usuario con ID ${userId} no existe.`);
    }
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  public createUser(userData: {
    username: string;
    email: string;
    passwordHash: string; // Recibe contraseña plana y la procesa
    role?: 'admin' | 'user' | 'guest';
  }): UserWithoutPassword {
    const cleanUsername = userData.username?.trim();
    const cleanEmail = userData.email?.trim().toLowerCase();

    if (!cleanUsername || cleanUsername.length < 3) {
      throw new Error('El nombre de usuario debe tener al menos 3 caracteres.');
    }

    // 1. Validar formato de email
    if (!validateEmail(cleanEmail)) {
      throw new Error('El formato del correo electrónico no es válido.');
    }

    // 2. Validar que el email no esté en uso
    const emailExists = this.users.some(u => u.email === cleanEmail);
    if (emailExists) {
      throw new Error('El correo electrónico ya se encuentra registrado.');
    }

    // 3. Validar seguridad de contraseña
    const passwordValidation = validatePassword(userData.passwordHash);
    if (!passwordValidation.isValid) {
      throw new Error(`Contraseña insegura: ${passwordValidation.errors.join(' ')}`);
    }

    // 4. Crear nuevo usuario
    const newUser: User = {
      id: `usr-${Math.random().toString(36).substr(2, 9)}`,
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: this.hashPassword(userData.passwordHash),
      role: userData.role || 'user',
      isActive: true,
      createdAt: new Date()
    };

    this.users.push(newUser);
    
    const { passwordHash, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  public authenticateUser(email: string, password: string): { token: string; user: UserWithoutPassword } {
    const cleanEmail = email?.trim().toLowerCase();
    const user = this.users.find(u => u.email === cleanEmail);

    if (!user) {
      throw new Error('Credenciales incorrectas o usuario no encontrado.');
    }

    if (!user.isActive) {
      throw new Error('La cuenta de usuario se encuentra inactiva.');
    }

    const hashed = this.hashPassword(password);
    if (user.passwordHash !== hashed) {
      throw new Error('Credenciales incorrectas o usuario no encontrado.');
    }

    // Retornamos un token simulado
    const token = `mock-session-jwt-token-for-${user.id}`;
    const { passwordHash, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
  }

  public updateUserRole(userId: string, newRole: 'admin' | 'user' | 'guest', requesterId: string): UserWithoutPassword {
    // 1. Validar que el solicitante sea un Administrador
    const requester = this.users.find(u => u.id === requesterId);
    if (!requester || requester.role !== 'admin') {
      throw new Error('Acceso denegado. Solo administradores pueden cambiar roles.');
    }

    // 2. Validar que el usuario objetivo exista
    const targetUser = this.users.find(u => u.id === userId);
    if (!targetUser) {
      throw new Error(`El usuario con ID ${userId} no existe.`);
    }

    // 3. CRÍTICO: Regla de Seguridad de Último Administrador Activo
    if (targetUser.role === 'admin' && newRole !== 'admin') {
      const activeAdmins = this.users.filter(u => u.role === 'admin' && u.isActive);
      if (activeAdmins.length === 1 && activeAdmins[0].id === targetUser.id) {
        throw new Error('Operación abortada: No se puede degradar al último administrador activo del sistema.');
      }
    }

    // 4. Actualizar el rol
    targetUser.role = newRole;
    const { passwordHash, ...userWithoutPassword } = targetUser;
    return userWithoutPassword;
  }

  public getUserStatistics(requesterId: string) {
    const requester = this.users.find(u => u.id === requesterId);
    if (!requester || requester.role !== 'admin') {
      throw new Error('Acceso denegado. Se requieren permisos de administrador.');
    }

    if (this.users.length === 0) {
      return {
        totalUsers: 0,
        activeCount: 0,
        inactiveCount: 0,
        ratioActive: 0.0,
        roleCount: { admin: 0, user: 0, guest: 0 },
        oldestUser: null,
        newestUser: null
      };
    }

    const totalUsers = this.users.length;
    const activeCount = this.users.filter(u => u.isActive).length;
    const inactiveCount = totalUsers - activeCount;
    const ratioActive = parseFloat((activeCount / totalUsers).toFixed(2));

    const roleCount = {
      admin: this.users.filter(u => u.role === 'admin').length,
      user: this.users.filter(u => u.role === 'user').length,
      guest: this.users.filter(u => u.role === 'guest').length
    };

    // Encontrar usuario más antiguo y más reciente por fecha de creación
    const oldestUser = this.users.reduce((prev, curr) => 
      prev.createdAt.getTime() < curr.createdAt.getTime() ? prev : curr
    );

    const newestUser = this.users.reduce((prev, curr) => 
      prev.createdAt.getTime() > curr.createdAt.getTime() ? prev : curr
    );

    return {
      totalUsers,
      activeCount,
      inactiveCount,
      ratioActive,
      roleCount,
      oldestUser: {
        id: oldestUser.id,
        username: oldestUser.username,
        role: oldestUser.role,
        createdAt: oldestUser.createdAt
      },
      newestUser: {
        id: newestUser.id,
        username: newestUser.username,
        role: newestUser.role,
        createdAt: newestUser.createdAt
      }
    };
  }
}
