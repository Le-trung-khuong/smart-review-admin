// src/components/common/EmptyState.tsx
import { Button } from './Button';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  title?: string;
  message?: string; // để tương thích với cách dùng cũ
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ title, message, description, action, className }: EmptyStateProps) {
  const displayTitle = title || (message ? 'Không có dữ liệu' : undefined);
  const displayDescription = description || message || 'Chưa có mục nào được tạo.';
  
  return (
    <div className={cn('text-center py-12', className)}>
      <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
        <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{displayTitle}</h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{displayDescription}</p>
      {action && (
        <div className="mt-6">
          <Button variant="primary" onClick={action.onClick}>{action.label}</Button>
        </div>
      )}
    </div>
  );
}