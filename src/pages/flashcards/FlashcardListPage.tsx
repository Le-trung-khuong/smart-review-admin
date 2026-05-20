// src/pages/flashcards/FlashcardListPage.tsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon, ArrowLeftIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { Button, ConfirmDialog, Spinner, EmptyState, ErrorState } from '@/components/common';
import { FlashcardRepository } from '@/repositories/FlashcardRepository';
import { useDocument } from '@/hooks/useDocument';
import type { Flashcard } from '@/models/Flashcard';
import toast from 'react-hot-toast';

export default function FlashcardListPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const flashcardRepo = new FlashcardRepository();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // Lấy thông tin lesson (để hiển thị tiêu đề)
  const { data: lesson, loading: loadingLesson, error: lessonError } = useDocument('lessons', lessonId);

  useEffect(() => {
    if (!lessonId) return;
    const unsubscribe = flashcardRepo.subscribe(
      [flashcardRepo.queryByLessonId(lessonId), flashcardRepo.orderByOrder()],
      (data) => {
        setFlashcards(data);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [lessonId, flashcardRepo]);

  const loadingOverall = loadingLesson || loading;
  const errorOverall = lessonError || error;

  const handleDelete = async () => {
    if (deleteId) {
      await flashcardRepo.delete(deleteId);
      toast.success('Flashcard đã được xóa');
      setDeleteId(null);
    }
  };

  const handleReorder = async (flashcard: Flashcard, direction: 'up' | 'down') => {
    if (reordering) return;
    setReordering(true);
    try {
      const currentIndex = flashcards.findIndex(f => f.id === flashcard.id);
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= flashcards.length) return;

      const targetFlashcard = flashcards[targetIndex];
      await flashcardRepo.update(flashcard.id, { order: targetFlashcard.order });
      await flashcardRepo.update(targetFlashcard.id, { order: flashcard.order });
      toast.success('Đã cập nhật thứ tự');
      // Refresh data bằng cách re-subscribe (đơn giản nhất là gọi lại effect)
      const unsub = flashcardRepo.subscribe(
        [flashcardRepo.queryByLessonId(lessonId!), flashcardRepo.orderByOrder()],
        (data) => setFlashcards(data)
      );
      unsub();
    } catch {
      toast.error('Lỗi khi thay đổi thứ tự');
    } finally {
      setReordering(false);
    }
  };

  if (loadingOverall) return <Spinner fullPage />;
  if (errorOverall) return <ErrorState message={errorOverall.message} onRetry={() => window.location.reload()} />;
  if (!lesson) return <ErrorState message="Không tìm thấy bài học" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate(`/courses/${courseId}/lessons`)} className="p-2">
            <ArrowLeftIcon className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Flashcards: {lesson.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Quản lý các thẻ ghi nhớ cho bài học
            </p>
          </div>
        </div>
        <Link to={`/courses/${courseId}/lessons/${lessonId}/flashcards/new`}>
          <Button variant="primary" className="w-full sm:w-auto">
            <PlusIcon className="w-5 h-5 mr-2" />
            Thêm flashcard
          </Button>
        </Link>
      </div>

      {/* Flashcards Grid */}
      {flashcards.length === 0 ? (
        <EmptyState
          title="Chưa có flashcard nào"
          description="Hãy tạo flashcard đầu tiên cho bài học này"
          action={{
            label: "Tạo flashcard",
            onClick: () => navigate(`/courses/${courseId}/lessons/${lessonId}/flashcards/new`),
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {flashcards.map((flashcard, idx) => (
            <FlashcardCard
              key={flashcard.id}
              flashcard={flashcard}
              index={idx}
              total={flashcards.length}
              onReorder={handleReorder}
              onDelete={() => setDeleteId(flashcard.id)}
              reordering={reordering}
              courseId={courseId!}
              lessonId={lessonId!}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Xóa flashcard"
        message="Bạn có chắc chắn muốn xóa flashcard này?"
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        variant="danger"
      />
    </div>
  );
}

// Component con cho mỗi flashcard card
function FlashcardCard({
  flashcard,
  index,
  total,
  onReorder,
  onDelete,
  reordering,
  courseId,
  lessonId,
}: {
  flashcard: Flashcard;
  index: number;
  total: number;
  onReorder: (card: Flashcard, direction: 'up' | 'down') => void;
  onDelete: () => void;
  reordering: boolean;
  courseId: string;
  lessonId: string;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Order & actions bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <span className="text-sm font-mono text-gray-500">#{flashcard.order}</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => onReorder(flashcard, 'up')}
            disabled={index === 0 || reordering}
            aria-label="Lên trên"
          >
            <ArrowUpIcon className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => onReorder(flashcard, 'down')}
            disabled={index === total - 1 || reordering}
            aria-label="Xuống dưới"
          >
            <ArrowDownIcon className="w-4 h-4" />
          </Button>
          <Link to={`/courses/${courseId}/lessons/${lessonId}/flashcards/${flashcard.id}/edit`}>
            <Button variant="ghost" size="xs" aria-label="Sửa">
              <PencilIcon className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="xs" onClick={onDelete} aria-label="Xóa" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
            <TrashIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Flip card */}
      <div
        className="relative h-64 cursor-pointer perspective"
        onClick={() => setFlipped(!flipped)}
      >
        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
          {/* Front (Question) */}
          <div className="absolute w-full h-full backface-hidden p-4 flex flex-col items-center justify-center text-center">
            {flashcard.imageUrl && (
              <div className="mb-3">
                <img src={flashcard.imageUrl} alt="Question" className="max-h-32 object-contain rounded" />
              </div>
            )}
            <p className="text-gray-900 dark:text-white text-lg font-medium">{flashcard.question}</p>
            <p className="text-xs text-gray-400 mt-2">👆 Nhấn để xem đáp án</p>
          </div>
          {/* Back (Answer) */}
          <div className="absolute w-full h-full backface-hidden rotate-y-180 p-4 flex flex-col items-center justify-center text-center bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
            <p className="text-gray-800 dark:text-gray-200">{flashcard.answer}</p>
            <p className="text-xs text-gray-400 mt-2">👆 Nhấn để quay lại câu hỏi</p>
          </div>
        </div>
      </div>
    </div>
  );
}