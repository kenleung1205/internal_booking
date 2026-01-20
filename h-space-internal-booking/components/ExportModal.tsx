import React, { useState } from 'react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (startDate: Date, endDate: Date) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport }) => {
  // Helpers for local date string YYYY-MM-DD
  const formatDateInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // First day of current month
    return formatDateInput(d);
  });

  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(0); // Last day of current month
    return formatDateInput(d);
  });

  if (!isOpen) return null;

  const handleConfirm = () => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    if (start > end) {
        alert("開始日期不能晚於結束日期");
        return;
    }

    onExport(start, end);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">匯出報表</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">開始日期</label>
             <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)} 
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2" 
             />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">結束日期</label>
             <input 
                type="date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)} 
                className="w-full bg-white border border-gray-900 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2" 
             />
           </div>
           <div className="flex justify-end gap-3 pt-2">
             <button 
                onClick={onClose} 
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
             >
                取消
             </button>
             <button 
                onClick={handleConfirm} 
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow transition"
             >
                確認匯出
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};