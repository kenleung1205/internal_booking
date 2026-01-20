import React, { useMemo } from 'react';
import { Booking, BookingStatus, ViewMode } from '../types';
import { ROOMS, START_HOUR, END_HOUR, TOTAL_HOURS, STATUS_LABELS, STATUS_COLORS } from '../constants';

interface SchedulerProps {
  currentDate: Date;
  viewMode: ViewMode;
  bookings: Booking[];
  onSlotClick: (roomId: string, time: Date) => void;
  onBookingClick: (booking: Booking) => void;
  onDateClick?: (date: Date) => void; // For month view drill-down
}

export const Scheduler: React.FC<SchedulerProps> = ({
  currentDate,
  viewMode,
  bookings,
  onSlotClick,
  onBookingClick,
  onDateClick
}) => {
  
  // --- Shared Helpers ---
  
  const getDayStart = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  };
  
  const getWeekDays = (baseDate: Date) => {
    const days = [];
    const currentDay = baseDate.getDay(); // 0 is Sunday
    // Adjust to make Monday index 0
    const diff = baseDate.getDate() - currentDay + (currentDay === 0 ? -6 : 1); 
    const monday = new Date(baseDate);
    monday.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        days.push(d);
    }
    return days;
  };

  const isSameDate = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  // --- Views ---

  const renderDayView = () => {
    // Generate time slots (columns)
    const timeSlots = [];
    for (let i = START_HOUR; i < END_HOUR; i++) {
      timeSlots.push(i);
    }

    const startOfDay = getDayStart(currentDate);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    const todaysBookings = bookings.filter(b => 
      b.start >= startOfDay && 
      b.end <= endOfDay && 
      b.status !== BookingStatus.CANCELLED
    );

    const getEventStyle = (start: Date, end: Date) => {
      const startMinutes = (start.getHours() * 60) + start.getMinutes();
      const endMinutes = (end.getHours() * 60) + end.getMinutes();
      const dayStartMinutes = START_HOUR * 60;
      const totalDayMinutes = TOTAL_HOURS * 60;
      const leftPercent = ((startMinutes - dayStartMinutes) / totalDayMinutes) * 100;
      const widthPercent = ((endMinutes - startMinutes) / totalDayMinutes) * 100;
      return {
        left: `${Math.max(0, leftPercent)}%`,
        width: `${Math.min(100 - Math.max(0, leftPercent), widthPercent)}%`,
      };
    };

    const handleGridClick = (roomId: string, e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percent = x / rect.width;
      const clickedHour = START_HOUR + (percent * TOTAL_HOURS);
      const hour = Math.floor(clickedHour);
      const minutes = Math.floor((clickedHour - hour) * 60);
      const roundedMinutes = Math.round(minutes / 15) * 15;
      const clickedTime = new Date(currentDate);
      clickedTime.setHours(hour, roundedMinutes, 0, 0);
      onSlotClick(roomId, clickedTime);
    };

    return (
      <div className="flex flex-col h-full border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="flex border-b bg-gray-50">
          <div className="w-40 flex-shrink-0 p-3 border-r bg-gray-100 font-bold text-gray-500 text-sm">
            房間 / 時間
          </div>
          <div className="flex-grow relative h-10">
             <div className="absolute inset-0 flex">
               {timeSlots.map(hour => (
                 <div key={hour} className="flex-1 border-r text-xs text-gray-500 flex items-center justify-center">
                   {hour}:00
                 </div>
               ))}
             </div>
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          {ROOMS.map(room => (
            <div key={room.id} className="flex border-b min-h-[80px] hover:bg-gray-50 transition-colors">
              <div className={`w-40 flex-shrink-0 p-3 border-r flex flex-col justify-center text-sm font-semibold text-gray-700 ${room.color}`}>
                {room.name}
              </div>
              <div 
                className="flex-grow relative cursor-crosshair group"
                onClick={(e) => handleGridClick(room.id, e)}
              >
                <div className="absolute inset-0 flex pointer-events-none">
                  {timeSlots.map(hour => (
                    <div key={hour} className="flex-1 border-r border-gray-100 group-hover:border-gray-200 transition-colors"></div>
                  ))}
                </div>
                {todaysBookings.filter(b => b.roomId === room.id).map(booking => {
                   const style = getEventStyle(booking.start, booking.end);
                   return (
                     <div
                      key={booking.id}
                      onClick={(e) => { e.stopPropagation(); onBookingClick(booking); }}
                      className={`absolute top-2 bottom-2 rounded px-2 py-1 text-xs cursor-pointer shadow-sm flex flex-col justify-center overflow-hidden hover:opacity-90 transition-opacity z-10 ${STATUS_COLORS[booking.status]}`}
                      style={style}
                      title={`${booking.clientName} (${STATUS_LABELS[booking.status]})`}
                     >
                       <div className="font-bold truncate">{booking.clientName}</div>
                       <div className="truncate opacity-90 scale-90 origin-left">
                         {booking.start.getHours()}:{booking.start.getMinutes().toString().padStart(2, '0')} - {booking.end.getHours()}:{booking.end.getMinutes().toString().padStart(2, '0')}
                       </div>
                     </div>
                   );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekDays = getWeekDays(currentDate);

    // Filter bookings for this week range
    const startOfWeek = getDayStart(weekDays[0]);
    const endOfWeek = new Date(weekDays[6]);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const weekBookings = bookings.filter(b => 
      b.start < endOfWeek && b.end > startOfWeek && b.status !== BookingStatus.CANCELLED
    );

    return (
      <div className="flex flex-col h-full border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="flex border-b bg-gray-50">
          <div className="w-32 flex-shrink-0 p-3 border-r bg-gray-100 font-bold text-gray-500 text-sm">
            房間 / 日期
          </div>
          <div className="flex-grow grid grid-cols-7">
             {weekDays.map(day => (
               <div key={day.toISOString()} className={`flex-1 border-r p-2 text-center text-sm ${isSameDate(day, new Date()) ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600'}`}>
                 <div>{day.toLocaleDateString('zh-HK', { weekday: 'short' })}</div>
                 <div className="text-xs">{day.getDate()}/{day.getMonth() + 1}</div>
               </div>
             ))}
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          {ROOMS.map(room => (
            <div key={room.id} className="flex border-b min-h-[100px] hover:bg-gray-50 transition-colors">
              <div className={`w-32 flex-shrink-0 p-3 border-r flex flex-col justify-center text-sm font-semibold text-gray-700 ${room.color}`}>
                {room.name}
              </div>
              <div className="flex-grow grid grid-cols-7">
                {weekDays.map(day => {
                  const dayBookings = weekBookings.filter(b => b.roomId === room.id && isSameDate(b.start, day));
                  // Sort by time
                  dayBookings.sort((a, b) => a.start.getTime() - b.start.getTime());

                  return (
                    <div 
                      key={day.toISOString()} 
                      className="border-r p-1 relative group cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => {
                          const time = new Date(day);
                          time.setHours(9, 0, 0, 0); // Default to 9am for quick add
                          onSlotClick(room.id, time);
                      }}
                    >
                      <div className="space-y-1">
                        {dayBookings.map(booking => (
                          <div 
                            key={booking.id}
                            onClick={(e) => { e.stopPropagation(); onBookingClick(booking); }}
                            className={`text-[10px] p-1 rounded truncate shadow-sm hover:opacity-80 ${STATUS_COLORS[booking.status]}`}
                          >
                             <span className="font-bold mr-1">
                               {booking.start.getHours()}:{booking.start.getMinutes().toString().padStart(2, '0')}
                             </span>
                             {booking.clientName}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    // Determine Month Grid
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0-6
    // Shift so Monday is 0
    const startOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    
    // Start date of the grid (could be prev month)
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - startOffset);

    // Generate 42 days (6 weeks) to cover any month configuration
    const gridDays = [];
    for(let i=0; i<42; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        gridDays.push(d);
    }

    const monthBookings = bookings.filter(b => 
        b.start >= gridDays[0] && b.end <= gridDays[gridDays.length-1] && b.status !== BookingStatus.CANCELLED
    );

    return (
       <div className="flex flex-col h-full border rounded-lg bg-white shadow-sm overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-7 border-b bg-gray-50">
             {['週一','週二','週三','週四','週五','週六','週日'].map(d => (
                 <div key={d} className="py-2 text-center text-xs font-bold text-gray-500">{d}</div>
             ))}
          </div>
          {/* Grid */}
          <div className="grid grid-cols-7 grid-rows-6 flex-1 min-h-0">
             {gridDays.map((day, idx) => {
                 const isCurrentMonth = day.getMonth() === month;
                 const dayEvents = monthBookings.filter(b => isSameDate(b.start, day));
                 dayEvents.sort((a,b) => a.start.getTime() - b.start.getTime());
                 const limit = 4; // Max events to show
                 const hiddenCount = Math.max(0, dayEvents.length - limit);

                 return (
                     <div 
                        key={idx} 
                        className={`border-b border-r p-1 flex flex-col cursor-pointer transition-colors hover:bg-gray-50 ${isCurrentMonth ? 'bg-white' : 'bg-gray-50/50'}`}
                        onClick={() => onDateClick && onDateClick(day)}
                     >
                        <div className={`text-xs text-right mb-1 ${isSameDate(day, new Date()) ? 'bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center ml-auto' : 'text-gray-500'}`}>
                            {day.getDate()}
                        </div>
                        <div className="flex-1 space-y-1 overflow-hidden">
                           {dayEvents.slice(0, limit).map(booking => {
                               return (
                                   <div 
                                      key={booking.id} 
                                      onClick={(e) => { e.stopPropagation(); onBookingClick(booking); }}
                                      className={`mb-1 px-1.5 py-0.5 rounded text-[10px] truncate cursor-pointer shadow-sm hover:opacity-80 transition-opacity ${STATUS_COLORS[booking.status]}`}
                                      title={`${booking.clientName} (${STATUS_LABELS[booking.status]})`}
                                   >
                                       <span className="font-bold mr-1">{booking.start.getHours()}:{booking.start.getMinutes().toString().padStart(2,'0')}</span>
                                       {booking.clientName}
                                   </div>
                               );
                           })}
                           {hiddenCount > 0 && (
                               <div className="text-[10px] text-gray-400 pl-3">
                                   還有 {hiddenCount} 個...
                               </div>
                           )}
                        </div>
                     </div>
                 );
             })}
          </div>
       </div>
    );
  };

  if (viewMode === 'month') return renderMonthView();
  if (viewMode === 'week') return renderWeekView();
  return renderDayView();
};