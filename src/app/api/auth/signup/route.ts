import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
const bcrypt: any = require('bcryptjs');
const jwt: any = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';

export async function POST(req: Request) {
  const body = await req.json();
  const { email, password } = body;
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection('users');
  const existing = await users.findOne({ email: email.toLowerCase() });
  if (existing) {
    return NextResponse.json({ error: 'User already exists' }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const res = await users.insertOne({ email: email.toLowerCase(), password: hashed, createdAt: new Date() });

  const user = { id: res.insertedId.toString(), email: email.toLowerCase() };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });

  const response = NextResponse.json({ user });
  response.cookies.set('notex_token', token, { httpOnly: true, path: '/', sameSite: 'lax' });
  return response;
}
