// src/pages/community/CommunityPage.tsx
import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  ChatBubbleLeftRightIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  PaperAirplaneIcon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Button, Input, Modal, ConfirmDialog, Spinner, EmptyState, ErrorState } from '@/components/common';
import { RoomRepository, MessageRepository } from '@/repositories/CommunityRepository';
import { UserRepository } from '@/repositories/UserRepository';
import { useAuth } from '@/contexts/useAuth';
import type { Room, Message } from '@/models/Community';
import type { User } from '@/models/User';

export default function CommunityPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [usersMap, setUsersMap] = useState<Map<string, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomForm, setRoomForm] = useState({ name: '', description: '' });
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [deleteRoomId, setDeleteRoomId] = useState<string | null>(null);
  const [deleteMessageId, setDeleteMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const roomRepo = new RoomRepository();
  const msgRepo = new MessageRepository();
  const userRepo = new UserRepository();

  // Load rooms
  useEffect(() => {
    const loadRooms = async () => {
      try {
        const allRooms = await roomRepo.getAll();
        setRooms(allRooms);
        if (allRooms.length > 0 && !selectedRoom) setSelectedRoom(allRooms[0]);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Lỗi tải phòng'));
      } finally {
        setLoading(false);
      }
    };
    loadRooms();
  }, []);

  // Load messages when selected room changes
  useEffect(() => {
    if (!selectedRoom) return;
    const loadMessages = async () => {
      try {
        const msgs = await msgRepo.getMessagesByRoom(selectedRoom.id);
        setMessages(msgs);
        // Fetch user info for unique userIds
        const userIds = [...new Set(msgs.map(m => m.userId))];
        const newMap = new Map(usersMap);
        for (const uid of userIds) {
          if (!newMap.has(uid)) {
            const userData = await userRepo.getById(uid);
            if (userData) newMap.set(uid, userData);
          }
        }
        setUsersMap(newMap);
        scrollToBottom();
      } catch (err) {
        toast.error('Lỗi tải tin nhắn');
      }
    };
    loadMessages();
    // Optional: realtime subscription (nếu muốn tự động cập nhật)
    const unsubscribe = msgRepo.subscribe(
      [msgRepo.queryByRoomId(selectedRoom.id), msgRepo.orderByCreatedAtDesc()],
      (newMsgs) => {
        setMessages(newMsgs);
        scrollToBottom();
      }
    );
    return unsubscribe;
  }, [selectedRoom]);

  const scrollToBottom = () => {
  setTimeout(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, 100);
};

  const handleCreateRoom = async () => {
    if (!roomForm.name.trim()) {
      toast.error('Vui lòng nhập tên phòng');
      return;
    }
    try {
      if (editingRoom) {
        await roomRepo.update(editingRoom.id, roomForm);
        toast.success('Cập nhật phòng thành công');
        setRooms(prev => prev.map(r => r.id === editingRoom.id ? { ...r, ...roomForm } : r));
      } else {
        const newRoom = await roomRepo.add({
          name: roomForm.name,
          description: roomForm.description,
          createdBy: user?.uid || 'admin',
        });
        setRooms(prev => [...prev, newRoom]);
        toast.success('Tạo phòng thành công');
      }
      setIsRoomModalOpen(false);
      setEditingRoom(null);
      setRoomForm({ name: '', description: '' });
    } catch (err) {
      toast.error('Lỗi lưu phòng');
    }
  };

  const handleDeleteRoom = async () => {
    if (!deleteRoomId) return;
    try {
      // Xóa tất cả tin nhắn trong phòng trước
      await msgRepo.deleteRoomMessages(deleteRoomId);
      await roomRepo.delete(deleteRoomId);
      setRooms(prev => prev.filter(r => r.id !== deleteRoomId));
      if (selectedRoom?.id === deleteRoomId) setSelectedRoom(rooms[0] || null);
      toast.success('Đã xóa phòng và tin nhắn');
    } catch (err) {
      toast.error('Lỗi xóa phòng');
    } finally {
      setDeleteRoomId(null);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedRoom || !newMessage.trim() || !user) return;
    setSending(true);
    try {
      await msgRepo.add({
  roomId: selectedRoom.id,
  userId: user.uid,
  text: newMessage,
      });
      setNewMessage('');
    } catch (err) {
      toast.error('Không thể gửi tin nhắn');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async () => {
    if (!deleteMessageId) return;
    try {
      await msgRepo.delete(deleteMessageId);
      setMessages(prev => prev.filter(m => m.id !== deleteMessageId));
      toast.success('Đã xóa tin nhắn');
    } catch (err) {
      toast.error('Lỗi xóa');
    } finally {
      setDeleteMessageId(null);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (error) return <ErrorState message={error.message} onRetry={() => window.location.reload()} />;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cộng đồng</h1>
        <Button onClick={() => setIsRoomModalOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-1" /> Tạo phòng
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden gap-4">
        {/* Rooms sidebar */}
        <div className="w-64 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-y-auto">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold">Phòng chat</h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {rooms.map(room => (
              <div
                key={room.id}
                className={`p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition ${selectedRoom?.id === room.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-500' : ''}`}
                onClick={() => setSelectedRoom(room)}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{room.name}</p>
                    <p className="text-xs text-gray-500 truncate">{room.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingRoom(room); setRoomForm({ name: room.name, description: room.description }); setIsRoomModalOpen(true); }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteRoomId(room.id); }}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat area */}
        {selectedRoom ? (
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
              <h2 className="font-semibold">{selectedRoom.name}</h2>
              <p className="text-xs text-gray-500">{selectedRoom.description}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <EmptyState message="Chưa có tin nhắn nào" title="Trống" />
              ) : (
                messages.map(msg => {
                  const sender = usersMap.get(msg.userId);
                  return (
                    <div key={msg.id} className="flex items-start gap-2 group">
                      {sender?.photoURL ? (
                        <img src={sender.photoURL} className="w-8 h-8 rounded-full" alt="" />
                      ) : (
                        <UserCircleIcon className="w-8 h-8 text-gray-400" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-medium text-sm text-gray-900 dark:text-white">
                            {sender?.displayName || sender?.email?.split('@')[0] || msg.userId.slice(0, 6)}
                          </span>
                          <span className="text-xs text-gray-400">
                            {msg.createdAt?.toDate?.().toLocaleTimeString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300">{msg.text}</p>
                      </div>
                      <button
                        onClick={() => setDeleteMessageId(msg.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Nhập tin nhắn với tư cách admin..."
                />
                <Button onClick={handleSendMessage} isLoading={sending} disabled={!newMessage.trim()}>
                  <PaperAirplaneIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl">
            <EmptyState message="Chọn một phòng để xem tin nhắn" />
          </div>
        )}
      </div>

      {/* Room Modal */}
      <Modal isOpen={isRoomModalOpen} onClose={() => setIsRoomModalOpen(false)} title={editingRoom ? 'Sửa phòng' : 'Tạo phòng mới'}>
        <div className="space-y-4">
          <Input
            label="Tên phòng"
            value={roomForm.name}
            onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
            placeholder="Ví dụ: Thảo luận chung"
          />
          <Input
            label="Mô tả"
            value={roomForm.description}
            onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
            placeholder="Mô tả mục đích phòng"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsRoomModalOpen(false)}>Hủy</Button>
            <Button onClick={handleCreateRoom}>{editingRoom ? 'Cập nhật' : 'Tạo'}</Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete Room */}
      <ConfirmDialog
        isOpen={!!deleteRoomId}
        title="Xóa phòng"
        message="Xóa phòng sẽ xóa tất cả tin nhắn trong đó. Hành động không thể hoàn tác."
        confirmLabel="Xóa"
        onConfirm={handleDeleteRoom}
        onCancel={() => setDeleteRoomId(null)}
        variant="danger"
      />
      {/* Confirm Delete Message */}
      <ConfirmDialog
        isOpen={!!deleteMessageId}
        title="Xóa tin nhắn"
        message="Bạn có chắc muốn xóa tin nhắn này?"
        confirmLabel="Xóa"
        onConfirm={handleDeleteMessage}
        onCancel={() => setDeleteMessageId(null)}
        variant="danger"
      />
    </div>
  );
}