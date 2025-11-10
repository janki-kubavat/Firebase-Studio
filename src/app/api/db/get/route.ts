import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'

export async function GET(req: Request) {
  const url = new URL(req.url);
  const path = url.searchParams.get('path');
  if (!path) return NextResponse.json({ error: 'path required' }, { status: 400 });

  const db = await getDb();

  // path format: collection or nested: users/<uid>/chats/<chatId>/messages
  const parts = path.split('/').filter(Boolean);
  try {
    if (parts.length === 1) {
      const coll = db.collection(parts[0]);
      const docs = await coll.find().sort({ createdAt: -1 }).toArray();
      return NextResponse.json(docs.map((d) => ({ id: d._id.toString(), ...d })));
    }

    // handle users/<uid>/chats -> map to chats collection with userId filter
    if (parts[0] === 'users' && parts[2] === 'chats') {
      const userId = parts[1];
      const coll = db.collection('chats');
      const docs = await coll.find({ userId }).sort({ createdAt: -1 }).toArray();
      return NextResponse.json(docs.map((d) => ({ id: d._id.toString(), ...d })));
    }

    // handle users/<uid>/chats/<chatId>/messages
    if (parts[0] === 'users' && parts[2] === 'chats' && parts[4] === 'messages') {
      const userId = parts[1];
      const chatId = parts[3];
      const coll = db.collection('messages');
      const docs = await coll.find({ userId, chatId }).sort({ createdAt: 1 }).toArray();
      return NextResponse.json(docs.map((d) => ({ id: d._id.toString(), ...d })));
    }

    // handle users/<uid>/notes
    if (parts[0] === 'users' && parts[2] === 'notes') {
      const userId = parts[1];
      const coll = db.collection('notes');
      const docs = await coll.find({ userId }).sort({ createdAt: -1 }).toArray();
      return NextResponse.json(docs.map((d) => ({ id: d._id.toString(), ...d })));
    }

    return NextResponse.json({ error: 'unsupported path' }, { status: 400 });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message || String(e) }, { status: 500 });
  }
}
