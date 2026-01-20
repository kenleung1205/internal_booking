import { Room, BookingStatus } from './types';

// The specific hardcoded list of rooms for h-Space
export const ROOMS: Room[] = [
  { id: 'pool', name: '恆溫水療池', color: 'bg-blue-100 border-blue-300 text-blue-800' },
  { id: 'activity_room', name: '活動室', color: 'bg-orange-100 border-orange-300 text-orange-800' },
  { id: 'digital_zone', name: '數碼天地', color: 'bg-cyan-100 border-cyan-300 text-cyan-800' },
  { id: 'life_zone', name: '生活體驗區', color: 'bg-green-100 border-green-300 text-green-800' },
  { id: 'kitchen', name: '共融廚房', color: 'bg-yellow-100 border-yellow-300 text-yellow-800' },
  { id: 'gym', name: '健身室', color: 'bg-red-100 border-red-300 text-red-800' },
  { id: 'yoga', name: '地暖瑜伽房', color: 'bg-rose-100 border-rose-300 text-rose-800' },
  { id: 'mindfulness', name: '正念空間', color: 'bg-indigo-100 border-indigo-300 text-indigo-800' },
  { id: 'labyrinth', name: '明陣', color: 'bg-purple-100 border-purple-300 text-purple-800' },
];

export const STATUS_LABELS: Record<BookingStatus, string> = {
  [BookingStatus.RESERVED]: '預留',
  [BookingStatus.CONFIRMED]: '已確認',
  [BookingStatus.CANCELLED]: '已取消',
};

export const STATUS_COLORS: Record<BookingStatus, string> = {
  [BookingStatus.RESERVED]: 'bg-yellow-400 text-white',
  [BookingStatus.CONFIRMED]: 'bg-green-500 text-white',
  [BookingStatus.CANCELLED]: 'bg-gray-400 text-white decoration-line-through',
};

// Start of day (08:00) and End of day (22:00)
export const START_HOUR = 8;
export const END_HOUR = 22;
export const TOTAL_HOURS = END_HOUR - START_HOUR; // 14 hours