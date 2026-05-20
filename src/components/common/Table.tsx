import React from 'react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string | number;
  emptyMessage?: string;
}

export function Table<T>({ data, columns, keyExtractor, emptyMessage = "Không có dữ liệu hiển thị" }: TableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800 text-sm text-left text-gray-500 dark:text-gray-400">
        {/* Tiêu đề bảng (Header) */}
        <thead className="bg-gray-50 dark:bg-gray-750 text-xs text-gray-700 dark:text-gray-300 uppercase font-semibold tracking-wider">
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" className={`px-6 py-4 ${column.className || ''}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        {/* Thân bảng (Body) */}
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={keyExtractor(item)} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className={`px-6 py-4 whitespace-nowrap text-gray-950 dark:text-gray-200 ${column.className || ''}`}>
                    {typeof column.accessor === 'function'
                      ? column.accessor(item)
                      : (item[column.accessor] as React.ReactNode)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}