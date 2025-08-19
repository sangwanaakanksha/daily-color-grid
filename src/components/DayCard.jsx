import React from 'react';
import { format } from 'date-fns';

const DayCard = ({ 
  date, 
  backgroundColor, 
  textColor, 
  activityCount, 
  isToday, 
  isCurrentMonth, 
  onClick 
}) => {
  return (
    <button
      onClick={onClick}
      className={`
        aspect-square rounded-lg border-2 transition-all duration-200
        hover:scale-105 hover:shadow-md
        ${isToday ? 'ring-2 ring-orange-300' : 'border-gray-200'}
        ${isCurrentMonth ? 'opacity-100' : 'opacity-40'}
      `}
      style={{ 
        backgroundColor: backgroundColor || '#f8fafc',
        color: textColor || '#000000'
      }}
    >
      <div className="flex flex-col items-center justify-center h-full">
        <span className="text-sm font-semibold">
          {format(date, 'd')}
        </span>
        {activityCount > 0 && (
          <div className="w-1 h-1 bg-current rounded-full mt-1 opacity-60" />
        )}
      </div>
    </button>
  );
};

export default DayCard;