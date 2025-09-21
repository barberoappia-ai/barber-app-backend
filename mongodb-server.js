/**
 * Server with MongoDB integration
 */
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberapp';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB conectado exitosamente');
    console.log(`📊 Base de datos: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}`);
    console.log(`🔌 Puerto: ${mongoose.connection.port}`);
    
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    process.exit(1);
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  full_name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['client', 'barber', 'admin'],
    default: 'client'
  },
  phone: {
    type: String,
    trim: true
  },
  avatar_url: {
    type: String,
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  },
  last_login: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Public JSON method
userSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    email: this.email,
    full_name: this.full_name,
    role: this.role,
    phone: this.phone,
    avatar_url: this.avatar_url,
    is_active: this.is_active,
    last_login: this.last_login,
    created_at: this.createdAt,
    updated_at: this.updatedAt
  };
};

// Service Schema
const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  duration_minutes: {
    type: Number,
    required: true,
    min: 15,
    max: 300
  },
  category: {
    type: String,
    enum: ['corte', 'barba', 'tinte', 'tratamiento', 'otros'],
    default: 'corte'
  },
  is_active: {
    type: Boolean,
    default: true
  },
  image_url: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  barber: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  appointment_date: {
    type: Date,
    required: true
  },
  appointment_time: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'],
    default: 'pending'
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  duration_minutes: {
    type: Number,
    required: true,
    min: 15,
    max: 300
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  client_phone: {
    type: String,
    trim: true
  },
  client_email: {
    type: String,
    trim: true,
    lowercase: true
  }
}, {
  timestamps: true
});

// Create models
const User = mongoose.model('User', userSchema);
const Service = mongoose.model('Service', serviceSchema);
const Appointment = mongoose.model('Appointment', appointmentSchema);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server with MongoDB is running!',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// Temporary endpoint to list users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, 'email full_name role');
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Temporary endpoint to clear users
app.delete('/api/users', async (req, res) => {
  try {
    await User.deleteMany({});
    res.json({ success: true, message: 'All users deleted' });
  } catch (error) {
    console.error('Error deleting users:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Auth endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, role } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        error: 'Email, password y nombre completo son requeridos'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'El usuario ya existe'
      });
    }

    // Create new user
    const user = new User({
      email,
      password,
      full_name,
      role: role || 'client'
    });

    await user.save();

    res.json({
      success: true,
      message: 'Usuario registrado exitosamente',
      user: user.toPublicJSON()
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email y password son requeridos'
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Login exitoso',
      user: user.toPublicJSON()
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Appointments endpoints
app.get('/api/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('client', 'full_name email phone')
      .populate('barber', 'full_name email phone')
      .populate('service', 'name price duration_minutes')
      .sort({ appointment_date: 1, appointment_time: 1 });

    res.json({
      success: true,
      appointments: appointments.map(apt => ({
        id: apt._id,
        client_name: apt.client?.full_name || 'Cliente',
        client_phone: apt.client?.phone || apt.client_phone || '+57 000 000 0000',
        barber_name: apt.barber?.full_name || 'Barbero',
        service: apt.service?.name || 'Servicio',
        date: apt.appointment_date.toISOString().split('T')[0],
        time: apt.appointment_time,
        status: apt.status,
        price: apt.price,
        duration: apt.duration_minutes,
        notes: apt.notes || ''
      }))
    });

  } catch (error) {
    console.error('Error obteniendo citas:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Services endpoints
app.get('/api/services', async (req, res) => {
  try {
    const services = await Service.find({ is_active: true }).sort({ name: 1 });

    res.json({
      success: true,
      services: services.map(service => ({
        id: service._id,
        name: service.name,
        description: service.description,
        price: service.price,
        duration_minutes: service.duration_minutes,
        category: service.category,
        image_url: service.image_url
      }))
    });

  } catch (error) {
    console.error('Error obteniendo servicios:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

// Initialize database and start server
const startServer = async () => {
  try {
    await connectDB();
    
    // Create default services if they don't exist
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      const defaultServices = [
        {
          name: 'Corte Clásico',
          description: 'Corte de cabello tradicional',
          price: 25000,
          duration_minutes: 30,
          category: 'corte'
        },
        {
          name: 'Corte + Barba',
          description: 'Corte de cabello y arreglo de barba',
          price: 35000,
          duration_minutes: 45,
          category: 'corte'
        },
        {
          name: 'Afeitado Clásico',
          description: 'Afeitado tradicional con navaja',
          price: 20000,
          duration_minutes: 25,
          category: 'barba'
        },
        {
          name: 'Corte Moderno',
          description: 'Corte de cabello con estilo moderno',
          price: 30000,
          duration_minutes: 40,
          category: 'corte'
        }
      ];

      await Service.insertMany(defaultServices);
      console.log('✅ Servicios por defecto creados');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Servidor con MongoDB ejecutándose en puerto ${PORT}`);
      console.log(`📱 Frontend: http://localhost:5173`);
      console.log(`🔧 API: http://localhost:${PORT}/api`);
      console.log(`💚 Health: http://localhost:${PORT}/api/health`);
    });

  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();

