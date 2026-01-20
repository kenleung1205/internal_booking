import React, { useState, useEffect } from 'react';
import { Scheduler } from './components/Scheduler';
import { BookingModal } from './components/BookingModal';
import { ExportModal } from './components/ExportModal';
import { Booking, ViewMode } from './types';
import { fetchBookings, createBooking, updateBooking, deleteBooking, exportBookingsToCSV } from './services/bookingService';

function App() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [bookings, setBookings] = useState<Booking[]>([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Partial<Booking> | undefined>(undefined);

  // Initial Load
  useEffect(() => {
    const data = fetchBookings();
    setBookings(data);
  }, []);

  // Handlers
  const handleDateChange = (offset: number) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + offset);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (offset * 7));
    } else if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + offset);
    }
    setCurrentDate(newDate);
  };

  const getDateLabel = () => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('zh-HK', options);
    } else if (viewMode === 'week') {
      // Find start of week (Monday)
      const d = new Date(currentDate);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const start = new Date(d.setDate(diff));
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return `${start.toLocaleDateString('zh-HK', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('zh-HK', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else {
      return currentDate.toLocaleDateString('zh-HK', { year: 'numeric', month: 'long' });
    }
  };

  const handleSlotClick = (roomId: string, time: Date) => {
    setEditingBooking({
      roomId,
      start: time,
      end: new Date(time.getTime() + 60 * 60 * 1000) 
    });
    setIsModalOpen(true);
  };

  const handleBookingClick = (booking: Booking) => {
    setEditingBooking(booking);
    setIsModalOpen(true);
  };

  const handleSaveBooking = (bookingData: Omit<Booking, 'id'> | Booking) => {
    try {
      if ('id' in bookingData && bookingData.id) {
        // Update
        const updatedList = updateBooking(bookingData as Booking, bookings);
        setBookings(updatedList);
      } else {
        // Create
        const newBooking = createBooking(bookingData, bookings);
        setBookings([...bookings, newBooking]);
      }
      setIsModalOpen(false);
      setEditingBooking(undefined);
    } catch (error: any) {
      alert(error.message || '操作失敗');
    }
  };

  const handleDeleteBooking = (id: string) => {
    const updatedList = deleteBooking(id, bookings);
    setBookings(updatedList);
    setIsModalOpen(false);
    setEditingBooking(undefined);
  };

  const handleExport = (startDate: Date, endDate: Date) => {
    exportBookingsToCSV(bookings, startDate, endDate);
    setIsExportModalOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Top Navigation Bar */}
      <header className="bg-white shadow z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-blue-600 tracking-tight">h-Space 訂房系統</h1>
            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs hidden sm:inline">職員專用</span>
          </div>
          
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* View Switcher */}
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setViewMode('month')}
                  className={`px-3 py-1 text-sm rounded-md transition ${viewMode === 'month' ? 'bg-white shadow text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  月
                </button>
                <button 
                  onClick={() => setViewMode('week')}
                  className={`px-3 py-1 text-sm rounded-md transition ${viewMode === 'week' ? 'bg-white shadow text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  週
                </button>
                <button 
                  onClick={() => setViewMode('day')}
                  className={`px-3 py-1 text-sm rounded-md transition ${viewMode === 'day' ? 'bg-white shadow text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  日
                </button>
            </div>

            {/* Date Nav */}
            <div className="flex items-center bg-gray-50 rounded-lg p-1 border">
              <button 
                onClick={() => handleDateChange(-1)}
                className="p-1 sm:p-2 hover:bg-white hover:shadow-sm rounded-md transition text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="px-2 sm:px-4 font-bold text-sm sm:text-lg text-gray-800 tabular-nums min-w-[100px] sm:min-w-[140px] text-center">
                {getDateLabel()}
              </div>
              <button 
                onClick={() => handleDateChange(1)}
                className="p-1 sm:p-2 hover:bg-white hover:shadow-sm rounded-md transition text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
            
            <button 
              onClick={() => setIsExportModalOpen(true)}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-3 py-2 rounded-lg font-medium shadow-sm transition flex items-center gap-2 text-sm sm:text-base"
              title="匯出 CSV 報表"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              <span className="hidden sm:inline">匯出</span>
            </button>

            <button 
              onClick={() => {
                setEditingBooking(undefined);
                setIsModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium shadow-sm transition flex items-center gap-2 text-sm sm:text-base"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              <span className="hidden sm:inline">新增預訂</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: Scheduler */}
      <main className="flex-1 overflow-hidden p-4 sm:p-6">
        <div className="max-w-7xl mx-auto h-full flex flex-col gap-4">
          
          {/* Quick Stats / Legend */}
          <div className="flex gap-6 text-sm text-gray-600 px-2">
             <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400"></span> 預留</div>
             <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span> 已確認</div>
             <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-gray-400"></span> 已取消</div>
          </div>

          <div className="flex-1 min-h-0">
             <Scheduler 
               currentDate={currentDate}
               viewMode={viewMode}
               bookings={bookings}
               onSlotClick={handleSlotClick}
               onBookingClick={handleBookingClick}
               onDateClick={(date) => {
                 setCurrentDate(date);
                 setViewMode('day');
               }}
             />
          </div>
        </div>
      </main>

      {/* Modals */}
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBooking}
        onDelete={handleDeleteBooking}
        initialData={editingBooking}
        selectedDate={currentDate}
      />
      
      <ExportModal 
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleExport}
      />
    </div>
  );
}

export default App;