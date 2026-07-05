import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db';
import { syncModels, User } from './models';

dotenv.config();

const seed = async () => {
  await connectDB();
  await syncModels();

  const existingAdmin = await User.findOne({ where: { email: 'admin@taskmanager.com' } });
  if (existingAdmin) {
    console.log('Admin account already exists.');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  await User.create({
    fullName: 'System Admin',
    email: 'admin@taskmanager.com',
    password: hashedPassword,
    role: 'Admin',
  });

  console.log('Default admin created:');
  console.log('  Email: admin@taskmanager.com');
  console.log('  Password: Admin@123');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
