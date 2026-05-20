export interface Flashcard {
  id: string;
  lessonId: string;
  question: string;
  answer: string;
  imageUrl?: string;
  order: number;
}