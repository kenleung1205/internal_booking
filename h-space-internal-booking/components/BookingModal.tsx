import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus } from '../types';
import { ROOMS, STATUS_LABELS } from '../constants';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (booking: Omit<Booking, 'id'> | Booking) => void;
  onDelete?: (id: string) => void;
  initialData?: Partial<Booking>;
  selectedDate: Date;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialData,
  selectedDate,
}) => {
  const [formData, setFormData] = useState<Partial<Booking>>({
    roomId: ROOMS[0].id,
    clientName: '',
    phone: '',
    price: 0,
    status: BookingStatus.RESERVED,
    start: new Date(),
    end: new Date()
  });

  // Time strings for input type="time"
  const [startTimeStr, setStartTimeStr] = useState('09:00');
  const [endTimeStr, setEndTimeStr] = useState('10:00');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({ ...formData, ...initialData });
        
        // Extract time strings from date objects
        if (initialData.start) {
          setStartTimeStr(initialData.start.toTimeString().substring(0, 5));
        } else {
            // Default start time based on click or default
            const d = new Date(selectedDate);
            d.setHours(9, 0, 0, 0);
            setStartTimeStr("09:00");
        }

        if (initialData.end) {
          setEndTimeStr(initialData.end.toTimeString().substring(0, 5));
        } else {
            const d = new Date(selectedDate);
            d.setHours(10, 0, 0, 0);
            setEndTimeStr("10:00");
        }
      } else {
        // Reset for new entry
        setFormData({
            roomId: ROOMS[0].id,
            clientName: '',
            phone: '',
            price: 0,
            status: BookingStatus.RESERVED,
        });
        setStartTimeStr("09:00");
        setEndTimeStr("10:00");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialData, selectedDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Construct full Date objects
    const [startH, startM] = startTimeStr.split(':').map(Number);
    const [endH, endM] = endTimeStr.split(':').map(Number);

    const startDate = new Date(selectedDate);
    startDate.setHours(startH, startM, 0, 0);

    const endDate = new Date(selectedDate);
    endDate.setHours(endH, endM, 0, 0);

    if (startDate >= endDate) {
      alert("結束時間必須晚於開始時間");
      return;
    }

    const bookingToSave = {
      ...formData,
      start: startDate,
      end: endDate,
    } as Booking;

    onSave(bookingToSave);
  };

  if (!isOpen) return null;

  const isEditMode = !!initialData?.id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">
            {isEditMode ? '編輯預訂' : '新增預訂'} - {selectedDate.toLocaleDateString('zh-HK')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Room Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">場地/房間</label>
            <select
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
              required
            >
              {ROOMS.map(room => (
                <option key={room.id} value={room.id}>{room.name}</option>
              ))}
            </select>
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">開始時間</label>
              <input
                type="time"
                value={startTimeStr}
                onChange={(e) => setStartTimeStr(e.target.value)}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">結束時間</label>
              <input
                type="time"
                value={endTimeStr}
                onChange={(e) => setEndTimeStr(e.target.value)}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                required
              />
            </div>
          </div>

          {/* Client Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">客戶名稱</label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                placeholder="陳大文"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">聯絡電話</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                placeholder="1234 5678"
                required
              />
            </div>
          </div>

          {/* Price & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">價錢 (HKD)</label>
              <input
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">狀態</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as BookingStatus })}
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2"
              >
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-4 space-x-3 border-t mt-4">
             {isEditMode && onDelete && (
              <button
                type="button"
                onClick={() => {
                   if(window.confirm('確定要刪除此預訂嗎？')) {
                       onDelete(formData.id!);
                   }
                }}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
              >
                刪除
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow transition"
            >
              儲存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};