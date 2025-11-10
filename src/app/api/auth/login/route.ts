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
  const user = await users.findOne({ email: email.toLowerCase() });
  if (!user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const payload = { id: user._id.toString(), email: user.email };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

  const response = NextResponse.json({ user: payload });
  response.cookies.set('notex_token', token, { httpOnly: true, path: '/', sameSite: 'lax' });
  return response;
}
