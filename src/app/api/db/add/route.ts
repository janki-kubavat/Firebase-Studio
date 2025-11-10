import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function POST(req: Request) {
  const url = new URL(req.url);
  const path = url.searchParams.get('path');
  const body = await req.json();
  if (!path) return NextResponse.json({ error: 'path required' }, { status: 400 });

  const db = await getDb();
  const parts = path.split('/').filter(Boolean);
  try {
    if (parts[0] === 'users' && parts[2] === 'chats') {
      // create a new chat in chats collection
      const userId = parts[1];
      const chats = db.collection('chats');
      const res = await chats.insertOne({ userId, ...body, createdAt: new Date() });
      const inserted = await chats.findOne({ _id: res.insertedId });
      return NextResponse.json({ id: res.insertedId.toString(), ...inserted });
    }

    if (parts[0] === 'users' && parts[2] === 'chats' && parts[4] === 'messages') {
      const userId = parts[1];
      const chatId = parts[3];
      const messages = db.collection('messages');
      const doc = { userId, chatId, ...body, createdAt: body.createdAt ? new Date(body.createdAt) : new Date() };
      const res = await messages.insertOne(doc);
      const inserted = await messages.findOne({ _id: res.insertedId });
      return NextResponse.json({ id: res.insertedId.toString(), ...inserted });
    }

    if (parts[0] === 'users' && parts[2] === 'notes') {
      const userId = parts[1];
      const notes = db.collection('notes');
      const doc = { userId, ...body, createdAt: body.createdAt ? new Date(body.createdAt) : new Date() };
      const res = await notes.insertOne(doc);
      const inserted = await notes.findOne({ _id: res.insertedId });
      return NextResponse.json({ id: res.insertedId.toString(), ...inserted });
    }

    return NextResponse.json({ error: 'unsupported path' }, { status: 400 });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}
