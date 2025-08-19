import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek } from 'date-fns';
import { colorThemes, getThemeColor, calculateDailyColor } from './utils/colorThemes';
import ActivityModal from './components/ActivityModal';
import DayCard from './components/DayCard';
import ThemeSelector from './components/ThemeSelector';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentTheme, setCurrentTheme] = useState('blue');
  const [dayData, setDayData] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('daily-color-data');
    if (saved) {
      setDayData(JSON.parse(saved));
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('daily-color-data', JSON.stringify(dayData));
  }, [dayData]);

  // Get calendar days including padding for proper week alignment
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Handle day click
  const handleDayClick = (date) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  // Get data for a specific day
  const getDayData = (date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return dayData[dateKey] || { activities: [] };
  };

  // Get color for a day
  const getDayColor = (date) => {
    const data = getDayData(date);
    return calculateDailyColor(data.activities, currentTheme);
  };

  // Save activities for a day
  const handleSaveActivities = (activities) => {
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    setDayData(prev => ({
      ...prev,
      [dateKey]: {
        activities,
        lastUpdated: new Date().toISOString()
      }
    }));
    setIsModalOpen(false);
  };

  // Get contrast color for text
  const getContrastColor = (hexColor) => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? '#000000' : '#ffffff';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Daily Color Grid</h1>
          
          <div className="flex items-center space-x-4">
            {/* Theme Selector */}
            <ThemeSelector 
              currentTheme={currentTheme}
              onThemeChange={setCurrentTheme}
            />
            
            {/* Month Navigation */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
                className="px-3 py-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              >
                ←
              </button>
              <span className="font-semibold text-gray-800 min-w-[120px] text-center">
                {format(currentDate, 'MMM yyyy')}
              </span>
              <button
                onClick={() => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
                className="px-3 py-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Centered with max width */}
      <div className="max-w-4xl mx-auto p-6">
        {/* Theme Preview */}
        <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            {colorThemes[currentTheme].name} Intensity Scale:
          </h3>
          <div className="flex space-x-1">
            {colorThemes[currentTheme].shades.map((color, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className="w-12 h-8 rounded border border-gray-200"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-gray-500 mt-1">{index * 20}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar Grid - Reduced size */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days - Proper week alignment */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date) => {
              const dayColor = getDayColor(date);
              const textColor = getContrastColor(dayColor);
              const activities = getDayData(date).activities;
              const isCurrentMonthDay = isSameMonth(date, currentDate);
              
              return (
                <DayCard
                  key={date.toISOString()}
                  date={date}
                  backgroundColor={dayColor}
                  textColor={textColor}
                  activityCount={activities.length}
                  isToday={isToday(date)}
                  isCurrentMonth={isCurrentMonthDay}
                  onClick={() => handleDayClick(date)}
                />
              );
            })}
          </div>
        </div>

        {/* Stats - Smaller and more compact */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-3 text-center">
            <div className="text-xl font-bold text-blue-600">
              {Object.keys(dayData).filter(key => 
                key.startsWith(format(currentDate, 'yyyy-MM'))
              ).length}
            </div>
            <div className="text-xs text-gray-600">Active Days</div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-3 text-center">
            <div className="text-xl font-bold text-green-600">
              {Math.round(
                (Object.keys(dayData).filter(key => 
                  key.startsWith(format(currentDate, 'yyyy-MM'))
                ).length / eachDayOfInterval({ start: monthStart, end: monthEnd }).length) * 100
              )}%
            </div>
            <div className="text-xs text-gray-600">Completion</div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-3 text-center">
            <div className="text-xl font-bold" style={{ color: colorThemes[currentTheme].shades[4] }}>
              {currentTheme.charAt(0).toUpperCase() + currentTheme.slice(1)}
            </div>
            <div className="text-xs text-gray-600">Theme</div>
          </div>
        </div>
      </div>

      {/* Activity Modal */}
      {selectedDate && (
        <ActivityModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          date={selectedDate}
          activities={getDayData(selectedDate).activities}
          onSave={handleSaveActivities}
          theme={currentTheme}
        />
      )}
    </div>
  );
}

export default App;