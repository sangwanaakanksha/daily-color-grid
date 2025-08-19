import React from 'react';
import { colorThemes } from '../utils/colorThemes';

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-600">Theme:</span>
      <select 
        value={currentTheme}
        onChange={(e) => onThemeChange(e.target.value)}
        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
      >
        {Object.entries(colorThemes).map(([key, theme]) => (
          <option key={key} value={key}>
            {theme.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ThemeSelector;