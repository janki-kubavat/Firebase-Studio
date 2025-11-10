import { NextResponse } from 'next/server'
const jwt: any = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_in_production';

export async function GET(req: Request) {
  try {
    const cookieHeader = (req.headers && (req as any).headers.get ? (req as any).headers.get('cookie') : (req as any).headers?.cookie) || '';
  const token = (cookieHeader || '').split(';').map((s: string) => s.trim()).find((s: string) => s.startsWith('notex_token='))?.split('=')[1] || '';
    if (!token) return NextResponse.json({ user: null });
    const payload = jwt.verify(token, JWT_SECRET) as { id: string; email: string };
    return NextResponse.json({ user: payload });
  } catch (e) {
    return NextResponse.json({ user: null });
  }
}
