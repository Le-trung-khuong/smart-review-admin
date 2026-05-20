import { useEffect, useState } from 'react';
import type { QueryConstraint, Unsubscribe } from '@/firebase/firestore';
import { BaseRepository } from '@/repositories/BaseRepository';

export function useCollection<T extends { id: string }>(
  repository: BaseRepository<T>,
  constraints: QueryConstraint[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub: Unsubscribe = repository.subscribe(
      constraints,
      (items) => {
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [repository, JSON.stringify(constraints)]);

  return { data, loading, error };
}