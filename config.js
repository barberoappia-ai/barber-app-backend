// MongoDB Configuration
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberapp';

// Server Configuration
export const PORT = process.env.PORT || 3001;
export const NODE_ENV = process.env.NODE_ENV || 'development';

// JWT Secret (para autenticación futura)
export const JWT_SECRET = process.env.JWT_SECRET || 'tu_jwt_secret_muy_seguro_aqui';

// Frontend URL
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

