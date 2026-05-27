import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectDB();

    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (existingAdmin) {
      return NextResponse.json({ message: 'Admin already exists' });
    }

    const hashedPassword = await bcrypt.hash('admin123', 12);

    await Admin.create({
      username: 'admin',
      password: hashedPassword,
    });

    return NextResponse.json({ message: 'Admin created successfully. Username: admin, Password: admin123' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}