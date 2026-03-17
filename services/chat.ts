import { db } from '@/firebaseConfig';
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp
} from 'firebase/firestore';

type Role = 'user' | 'assistant';

export type Message = {
  id?: string; // optional (Firestore generates it)
  role: Role;
  content: string;
  createdAt?: any;
};

type Chat = {
  id: string;
  title: string;
  createdAt?: any;
  updatedAt?: any;
};

// ✅ Create new chat
export async function createChat(userId: string, title: string) {
  const chatRef = await addDoc(collection(db, `users/${userId}/chats`), {
    title,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return chatRef.id;
}

// ✅ Save message
export async function saveMessage(
  userId: string,
  chatId: string,
  message: Omit<Message, 'id'>
) {
  await addDoc(
    collection(db, `users/${userId}/chats/${chatId}/messages`),
    {
      ...message,
      createdAt: serverTimestamp(),
    }
  );
}

// ✅ Get chats list
export async function fetchChats(userId: string): Promise<Chat[]> {
  const q = query(
    collection(db, `users/${userId}/chats`),
    orderBy('updatedAt', 'desc')
  );

  const snap = await getDocs(q);

  return snap.docs.map((doc) => {
    const data = doc.data();

    return {
      id: doc.id,
      title: data.title,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

// ✅ Get messages of a chat
export async function fetchMessages(
  userId: string,
  chatId: string
): Promise<Message[]> {
  const q = query(
    collection(db, `users/${userId}/chats/${chatId}/messages`),
    orderBy('createdAt')
  );

  const snap = await getDocs(q);

  return snap.docs.map((doc) => {
    const data = doc.data();

    return {
      id: doc.id,
      role: data.role as Role, // ✅ fix type issue
      content: data.content,
      createdAt: data.createdAt,
    };
  });
}