import { Booking, BookingStatus } from '../types';
import { ROOMS } from '../constants';

const STORAGE_KEY = 'h-space-bookings-v1';

// Helper to revive dates from JSON
const parseBookingDates = (booking: any): Booking => ({
  ...booking,
  start: new Date(booking.start),
  end: new Date(booking.end),
});

export const fetchBookings = (): Booking[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    const parsed = JSON.parse(data);
    return parsed.map(parseBookingDates);
  } catch (e) {
    console.error("Failed to parse bookings", e);
    return [];
  }
};

export const saveBookings = (bookings: Booking[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
};

export const checkConflict = (
  newBooking: Omit<Booking, 'id'>,
  existingBookings: Booking[],
  excludeId?: string
): boolean => {
  // Filter out cancelled bookings, they don't cause conflicts
  const activeBookings = existingBookings.filter(b => 
    b.status !== BookingStatus.CANCELLED && 
    b.roomId === newBooking.roomId &&
    (excludeId ? b.id !== excludeId : true)
  );

  const newStart = newBooking.start.getTime();
  const newEnd = newBooking.end.getTime();

  return activeBookings.some(existing => {
    const existingStart = existing.start.getTime();
    const existingEnd = existing.end.getTime();

    // Overlap logic: (StartA < EndB) and (EndA > StartB)
    return newStart < existingEnd && newEnd > existingStart;
  });
};

export const createBooking = (bookingData: Omit<Booking, 'id'>, currentBookings: Booking[]): Booking => {
  if (checkConflict(bookingData, currentBookings)) {
    throw new Error('該時段此房間已被預訂 (Conflict Detected)');
  }
  
  const newBooking: Booking = {
    ...bookingData,
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
  };

  const updated = [...currentBookings, newBooking];
  saveBookings(updated);
  return newBooking;
};

export const updateBooking = (updatedBooking: Booking, currentBookings: Booking[]) => {
  if (checkConflict(updatedBooking, currentBookings, updatedBooking.id)) {
    throw new Error('該時段此房間已被預訂 (Conflict Detected)');
  }

  const updated = currentBookings.map(b => b.id === updatedBooking.id ? updatedBooking : b);
  saveBookings(updated);
  return updated;
};

export const deleteBooking = (id: string, currentBookings: Booking[]) => {
  const updated = currentBookings.filter(b => b.id !== id);
  saveBookings(updated);
  return updated;
};

export const exportBookingsToCSV = (bookings: Booking[], startDate?: Date, endDate?: Date) => {
  let filteredBookings = bookings;
  
  // Filter by date range if provided
  if (startDate && endDate) {
    filteredBookings = bookings.filter(b => b.start >= startDate && b.start <= endDate);
  }

  // Sort by date ascending
  filteredBookings.sort((a, b) => a.start.getTime() - b.start.getTime());

  // Added '日期' column, separate from time
  const headers = ['預訂ID', '日期', '房間/場地', '客戶名稱', '聯絡電話', '開始時間', '結束時間', '價錢', '狀態'];
  
  const csvContent = [
    headers.join(','),
    ...filteredBookings.map(b => {
      const roomName = ROOMS.find(r => r.id === b.roomId)?.name || b.roomId;
      
      const dateStr = `${b.start.getFullYear()}/${b.start.getMonth() + 1}/${b.start.getDate()}`;
      
      const formatTime = (date: Date) => {
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
      };

      // Escape quotes in strings
      const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;
      
      return [
        b.id,
        escape(dateStr),
        escape(roomName),
        escape(b.clientName),
        escape(b.phone),
        escape(formatTime(b.start)),
        escape(formatTime(b.end)),
        b.price,
        b.status
      ].join(',');
    })
  ].join('\n');

  // Add BOM (\uFEFF) for Excel to recognize UTF-8
  const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  
  const filenameDate = startDate 
    ? `${startDate.getFullYear()}${String(startDate.getMonth()+1).padStart(2,'0')}${String(startDate.getDate()).padStart(2,'0')}` 
    : new Date().toISOString().slice(0,10);

  link.setAttribute('download', `h-space_bookings_${filenameDate}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};