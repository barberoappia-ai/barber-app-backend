/**
 * Script para inicializar datos de prueba en MongoDB
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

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

// Connect to MongoDB
const connectDB = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/barberapp';
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB conectado exitosamente');
    
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    process.exit(1);
  }
};

// Seed data
const seedData = async () => {
  try {
    console.log('🌱 Iniciando seed de datos...');

    // Clear existing data
    await User.deleteMany({});
    await Service.deleteMany({});
    await Appointment.deleteMany({});
    console.log('🗑️ Datos existentes eliminados');

    // Create users one by one to trigger pre-save hooks
    const userData = [
      {
        email: 'admin@barberapp.com',
        password: 'admin123',
        full_name: 'Administrador',
        role: 'admin',
        phone: '+57 300 000 0000'
      },
      {
        email: 'barbero1@barberapp.com',
        password: 'barbero123',
        full_name: 'Carlos Mendoza',
        role: 'barber',
        phone: '+57 300 111 1111'
      },
      {
        email: 'barbero2@barberapp.com',
        password: 'barbero123',
        full_name: 'Miguel Torres',
        role: 'barber',
        phone: '+57 300 222 2222'
      },
      {
        email: 'cliente1@barberapp.com',
        password: 'cliente123',
        full_name: 'Juan Pérez',
        role: 'client',
        phone: '+57 300 333 3333'
      },
      {
        email: 'cliente2@barberapp.com',
        password: 'cliente123',
        full_name: 'Luis García',
        role: 'client',
        phone: '+57 300 444 4444'
      }
    ];

    const users = [];
    for (const userInfo of userData) {
      const user = new User(userInfo);
      await user.save();
      users.push(user);
    }
    console.log('👥 Usuarios creados:', users.length);

    // Create services
    const services = await Service.insertMany([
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
      },
      {
        name: 'Tinte de Cabello',
        description: 'Tinte profesional para cabello',
        price: 45000,
        duration_minutes: 60,
        category: 'tinte'
      }
    ]);
    console.log('✂️ Servicios creados:', services.length);

    // Create appointments
    const barbers = users.filter(u => u.role === 'barber');
    const clients = users.filter(u => u.role === 'client');
    
    const appointments = await Appointment.insertMany([
      {
        client: clients[0]._id,
        barber: barbers[0]._id,
        service: services[0]._id,
        appointment_date: new Date('2024-01-20'),
        appointment_time: '10:00',
        status: 'confirmed',
        price: services[0].price,
        duration_minutes: services[0].duration_minutes,
        client_phone: clients[0].phone,
        client_email: clients[0].email,
        notes: 'Cliente prefiere corte corto'
      },
      {
        client: clients[1]._id,
        barber: barbers[0]._id,
        service: services[1]._id,
        appointment_date: new Date('2024-01-20'),
        appointment_time: '14:00',
        status: 'pending',
        price: services[1].price,
        duration_minutes: services[1].duration_minutes,
        client_phone: clients[1].phone,
        client_email: clients[1].email
      },
      {
        client: clients[0]._id,
        barber: barbers[1]._id,
        service: services[2]._id,
        appointment_date: new Date('2024-01-21'),
        appointment_time: '09:30',
        status: 'completed',
        price: services[2].price,
        duration_minutes: services[2].duration_minutes,
        client_phone: clients[0].phone,
        client_email: clients[0].email
      }
    ]);
    console.log('📅 Citas creadas:', appointments.length);

    console.log('✅ Seed completado exitosamente!');
    console.log('\n📋 Credenciales de prueba:');
    console.log('👑 Admin: admin@barberapp.com / admin123');
    console.log('✂️ Barbero 1: barbero1@barberapp.com / barbero123');
    console.log('✂️ Barbero 2: barbero2@barberapp.com / barbero123');
    console.log('👤 Cliente 1: cliente1@barberapp.com / cliente123');
    console.log('👤 Cliente 2: cliente2@barberapp.com / cliente123');

  } catch (error) {
    console.error('❌ Error en seed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔒 Conexión cerrada');
    process.exit(0);
  }
};

// Run seed
const runSeed = async () => {
  await connectDB();
  await seedData();
};

runSeed();

