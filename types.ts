export enum BookingStatus {
  RESERVED = 'RESERVED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

export type ViewMode = 'day' | 'week' | 'month';

export interface Booking {
  id: string;
  roomId: string;
  clientName: string;
  phone: string;
  start: Date; // ISO Date object in runtime, string in JSON
  end: Date;   // ISO Date object in runtime, string in JSON
  price: number;
  status: BookingStatus;
  notes?: string;
}

export interface Room {
  id: string;
  name: string;
  color: string; // Tailwind color class for visual distinction
}

export interface TimeSlot {
  hour: number;
  label: string;
}