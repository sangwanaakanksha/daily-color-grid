import React from 'react';
import { getThemeColor } from '../utils/colorThemes';

const IntensitySlider = ({ value, onChange, theme }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">Intensity</label>
        <span className="text-sm text-gray-500">{value}%</span>
      </div>
      
      {/* Visual preview */}
      <div 
        className="w-full h-4 rounded border border-gray-200"
        style={{ backgroundColor: getThemeColor(theme, value) }}
      />
      
      {/* Slider */}
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      
      <div className="flex justify-between text-xs text-gray-400">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
};

export default IntensitySlider;