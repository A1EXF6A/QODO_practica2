import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './routes/user.routes';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware globales
app.use(cors());
app.use(express.json());

// Ruta inicial informativa
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Bienvenido a la API Demo de Usuarios con Express, TypeScript y Qodo Cover',
    endpoints: '/api/users',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rutas de la API
app.use('/api/users', userRoutes);

// Middleware Global de Manejo de Errores
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    detail: err.message || 'Error interno del servidor no controlado.',
    code: 'INTERNAL_SERVER_ERROR'
  });
});

// Iniciar servidor solo si no estamos ejecutando pruebas unitarias
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor TypeScript corriendo en http://localhost:${PORT}`);
  });
}

export default app;
