import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gatherup';

const testUsers = [
  {
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'password123',
    role: 'admin'
  },
  {
    name: 'Organizer User',
    email: 'organizer@test.com',
    password: 'password123',
    role: 'organizer'
  },
  {
    name: 'Attendee User',
    email: 'attendee@test.com',
    password: 'password123',
    role: 'attendee'
  }
];

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🌱 Seeding test users...');

    for (const userData of testUsers) {
      const existing = await User.findOne({ email: userData.email });
      
      if (existing) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      const passwordHash = await bcrypt.hash(userData.password, 10);
      await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash,
        role: userData.role
      });

      console.log(`✅ Created ${userData.role}: ${userData.email}`);
    }

    console.log('🎉 Seeding completed!');
    console.log('\n📝 Test Accounts:');
    console.log('👑 Admin: admin@test.com / password123');
    console.log('📊 Organizer: organizer@test.com / password123');
    console.log('🎫 Attendee: attendee@test.com / password123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
}

seed();
