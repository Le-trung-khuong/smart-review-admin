import { useEffect, useState } from 'react';
import { doc, onSnapshot, type Unsubscribe } from '@/firebase/firestore';
import { db } from '@/firebase/config';

export function useDocument<T>(collectionName: string, id: string | undefined) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    const unsub: Unsubscribe = onSnapshot(doc(db, collectionName, id),
      (snap) => {
        if (snap.exists()) {
          setData({ id: snap.id, ...snap.data() } as T);
        } else {
          setData(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => { setError(err); setLoading(false); }
    );
    return () => unsub();
  }, [collectionName, id]);

  return { data, loading, error };
}