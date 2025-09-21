/**
 * Simple server for testing - no Supabase dependencies
 */
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// Mock auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email y contraseña son requeridos'
    });
  }

  // Mock successful login
  res.json({
    success: true,
    message: 'Login exitoso (mock)',
    user: {
      id: 'mock-user-id',
      email: email,
      role: 'client',
      full_name: 'Usuario de Prueba'
    }
  });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, full_name, role } = req.body;
  
  if (!email || !password || !full_name) {
    return res.status(400).json({
      success: false,
      error: 'Email, password y nombre completo son requeridos'
    });
  }

  // Mock successful registration
  res.json({
    success: true,
    message: 'Usuario registrado exitosamente (mock)',
    user: {
      id: 'mock-user-id',
      email: email,
      role: role || 'client',
      full_name: full_name
    }
  });
});

// Mock appointments
app.get('/api/appointments', (req, res) => {
  res.json({
    success: true,
    appointments: [
      {
        id: '1',
        barber_name: 'Carlos Mendoza',
        service: 'Corte Clásico',
        date: '2024-01-15',
        time: '10:00',
        status: 'confirmed',
        price: 25000,
        barber_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
      }
    ]
  });
});

// Mock services
app.get('/api/services', (req, res) => {
  res.json({
    success: true,
    services: [
      {
        id: '1',
        name: 'Corte Clásico',
        description: 'Corte tradicional con tijeras y máquina',
        price: 25.00,
        duration_minutes: 30,
        category: 'Cortes'
      },
      {
        id: '2',
        name: 'Corte + Barba',
        description: 'Corte completo con arreglo de barba',
        price: 40.00,
        duration_minutes: 45,
        category: 'Combo'
      },
      {
        id: '3',
        name: 'Afeitado Premium',
        description: 'Afeitado con navaja y toallas calientes',
        price: 30.00,
        duration_minutes: 25,
        category: 'Afeitado'
      }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Simple server running on port ${PORT}`);
  console.log(`📱 Frontend: http://localhost:5173`);
  console.log(`🔧 API: http://localhost:${PORT}/api`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health`);
});
