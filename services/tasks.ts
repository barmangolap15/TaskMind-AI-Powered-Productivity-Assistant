import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export type Priority = 'low' | 'medium' | 'high';

export interface SubTask {
  title: string;
  date?: string | null;
  time?: string | null;
  priority?: Priority | null;
  done?: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  details?: string | null;
  priority?: Priority | null;
  date?: string | null;
  time?: string | null;

  // ✅ NEW
  subtasks?: SubTask[];

  createdAt?: any;
  updatedAt?: any;
}

const tasksCollection = collection(db, 'tasks');

export async function createTask(
  userId: string,
  title: string,
  priority?: Priority | null,
  date?: string | null,
  time?: string | null
) {
  if (!userId) throw new Error('userId is required');
  if (!title || title.trim() === '') throw new Error('title is required');

  const payload = {
    userId,
    title: title.trim(),
    date: date ?? null,
    time: time ?? null,
    priority: priority ?? null,

    // ✅ NEW
    subtasks: [],

    createdAt: serverTimestamp(),
  };

  const ref = await addDoc(tasksCollection, payload as any);
  return ref.id;
}

export async function addSubtasks(taskId: string, subtasks: SubTask[]) {
  if (!taskId) throw new Error('taskId is required');

  const ref = doc(db, 'tasks', taskId);

  await updateDoc(ref, {
    subtasks,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleSubtask(
  taskId: string,
  index: number,
  current: SubTask[]
) {
  const updated = [...current];
  updated[index].done = !updated[index].done;

  await updateDoc(doc(db, 'tasks', taskId), {
    subtasks: updated,
    updatedAt: serverTimestamp(),
  });
}

export async function updateTask(taskId: string, fields: Partial<Pick<Task, 'title' | 'details' | 'priority' | 'date' | 'time'>>) {
  if (!taskId) throw new Error('taskId is required');
  const ref = doc(db, 'tasks', taskId);
  await updateDoc(ref, {
    ...fields,
    updatedAt: serverTimestamp(),
  } as any);
}

// Real-time subscription. Returns unsubscribe function.
export function subscribeToTasks(userId: string, onUpdate: (tasks: Task[]) => void) {
  // Avoid ordering on the server to prevent the need for a composite index.
  // We'll sort client-side by createdAt (descending).
  const q = query(tasksCollection, where('userId', '==', userId));
  const unsub = onSnapshot(
    q,
    (snapshot) => {
      const tasks: Task[] = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
      // sort by createdAt.seconds (if present) descending
      tasks.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
      onUpdate(tasks);
    },
    (err) => {
      // If the query needs an index this listener will error. Report and return empty list so UI can show 'No data'.
      // The error message includes a console link to create the index in Firebase console.
      // eslint-disable-next-line no-console
      console.warn('subscribeToTasks snapshot error', err);
      onUpdate([]);
    }
  );
  return unsub;
}

export async function fetchTasksOnce(userId: string) {
  const q = query(tasksCollection, where('userId', '==', userId));
  try {
    const snap = await getDocs(q);
    const tasks = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Task[];
    tasks.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
    return tasks;
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.warn('fetchTasksOnce error', err);
    return [];
  }
}

export async function deleteTask(taskId: string) {
  if (!taskId) throw new Error('taskId is required');
  const ref = doc(db, 'tasks', taskId);
  await deleteDoc(ref);
}
