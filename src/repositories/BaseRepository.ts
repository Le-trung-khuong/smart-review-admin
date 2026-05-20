// src/repositories/BaseRepository.ts
import { db } from '@/firebase/config';
import { 
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs, 
  query, onSnapshot, serverTimestamp,
  type Unsubscribe,
  type QueryConstraint,
  type DocumentData,
  type WithFieldValue
} from '@/firebase/firestore';

export class BaseRepository<T extends { id: string }> {
  protected collectionName: string;
  
  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  protected colRef() {
    return collection(db, this.collectionName);
  }

  async getAll(): Promise<T[]> {
    const snapshot = await getDocs(this.colRef());
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as T));
  }

  async getById(id: string): Promise<T | null> {
    const snap = await getDoc(doc(db, this.collectionName, id));
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null;
  }

  // Add: nhận data không cần id, createdAt, updatedAt
  async add(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const docRef = await addDoc(this.colRef(), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    } as WithFieldValue<DocumentData>);
    return { id: docRef.id, ...data } as T;
  }

  // Update: chỉ cần partial data, không cần updatedAt (tự thêm)
  async update(id: string, data: Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
    await updateDoc(doc(db, this.collectionName, id), {
      ...data,
      updatedAt: serverTimestamp()
    } as Partial<T>);
  }

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, this.collectionName, id));
  }

  subscribe(
    constraints: QueryConstraint[] = [],
    callback: (data: T[]) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    const q = query(this.colRef(), ...constraints);
    return onSnapshot(q, 
      (snapshot) => callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as T))),
      (err) => onError?.(err)
    );
  }

  query(constraints: QueryConstraint[]) {
    return query(this.colRef(), ...constraints);
  }
}