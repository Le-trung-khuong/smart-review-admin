// src/repositories/FlashcardRepository.ts
import { BaseRepository } from './BaseRepository';
import type { Flashcard } from '@/models/Flashcard';
import { where, orderBy, getDocs } from '@/firebase/firestore';

export class FlashcardRepository extends BaseRepository<Flashcard> {
  constructor() {
    super('flashcards');
  }

  async getByLessonId(lessonId: string): Promise<Flashcard[]> {
    const q = this.query([where('lessonId', '==', lessonId), orderBy('order', 'asc')]);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Flashcard));
  }

  queryByLessonId(lessonId: string) {
    return where('lessonId', '==', lessonId);
  }

  orderByOrder() {
    return orderBy('order', 'asc');
  }
}