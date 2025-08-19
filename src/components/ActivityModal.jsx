import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { X, Plus, Trash2 } from 'lucide-react'
import { Dialog } from '@headlessui/react'
import IntensitySlider from './IntensitySlider'
import { getThemeColor, calculateDailyColor } from '../utils/colorThemes'
import clsx from 'clsx'

// Predefined categories with default weights
const CATEGORIES = [
  { name: 'Work', weight: 8 },
  { name: 'Health & Fitness', weight: 6 },
  { name: 'Family & Social', weight: 7 },
  { name: 'Learning & Growth', weight: 5 },
  { name: 'Recreation & Hobbies', weight: 4 },
  { name: 'Household & Admin', weight: 3 },
  { name: 'Rest & Recovery', weight: 2 },
  { name: 'Other', weight: 5 }
];

const ActivityModal = ({ isOpen, onClose, date, activities, onSave, theme }) => {
  const [localActivities, setLocalActivities] = useState([])
  const [categoryWeights, setCategoryWeights] = useState({})

  useEffect(() => {
    // Initialize with existing activities
    setLocalActivities([...activities])
    
    // Initialize category weights
    const weights = {};
    CATEGORIES.forEach(cat => {
      weights[cat.name] = cat.weight;
    });
    setCategoryWeights(weights);
  }, [activities])

  const addActivity = () => {
    setLocalActivities(prev => [
      ...prev,
      {
        id: Date.now(),
        name: '',
        category: 'Work',
        intensity: 50,
        weight: categoryWeights['Work'] || 8
      }
    ])
  }

  const updateActivity = (id, field, value) => {
    setLocalActivities(prev =>
      prev.map(activity => {
        if (activity.id === id) {
          const updated = { ...activity, [field]: value };
          // Auto-update weight when category changes
          if (field === 'category') {
            updated.weight = categoryWeights[value] || 5;
          }
          return updated;
        }
        return activity;
      })
    )
  }

  const updateCategoryWeight = (category, weight) => {
    setCategoryWeights(prev => ({ ...prev, [category]: weight }));
    // Update all activities in this category
    setLocalActivities(prev =>
      prev.map(activity =>
        activity.category === category ? { ...activity, weight } : activity
      )
    );
  };

  const removeActivity = (id) => {
    setLocalActivities(prev => prev.filter(activity => activity.id !== id))
  }

  const handleSave = () => {
    const validActivities = localActivities.filter(activity => activity.name.trim())
    onSave(validActivities)
  }

  const calculateDailyIntensity = () => {
    if (localActivities.length === 0) return 0
    
    const validActivities = localActivities.filter(activity => activity.name.trim())
    if (validActivities.length === 0) return 0
    
    const totalWeightedIntensity = validActivities.reduce((sum, activity) => {
      return sum + (activity.intensity * activity.weight)
    }, 0)
    
    const totalWeight = validActivities.reduce((sum, activity) => sum + activity.weight, 0)
    return totalWeight > 0 ? Math.min(100, totalWeightedIntensity / totalWeight) : 0
  }

  // Use the new theme system for colors
  const getDailyColor = () => {
    const validActivities = localActivities.filter(activity => activity.name.trim())
    return calculateDailyColor(validActivities, theme)
  }

  // Group activities by category for display
  const activitiesByCategory = localActivities.reduce((acc, activity) => {
    if (!acc[activity.category]) acc[activity.category] = [];
    acc[activity.category].push(activity);
    return acc;
  }, {});

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <Dialog.Title className="text-xl font-semibold text-gray-900">
                Activities for {format(date, 'MMMM d, yyyy')}
              </Dialog.Title>
              <p className="text-sm text-gray-500 mt-1">
                Add activities by category with intensity levels
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {/* Daily Preview */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Daily Preview</span>
                <span className="text-sm text-gray-500">
                  {calculateDailyIntensity().toFixed(0)}% intensity
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <div
                  className="w-full h-8 rounded-lg border border-gray-200"
                  style={{ backgroundColor: getDailyColor() }}
                />
                <span className="text-xs text-gray-500 font-mono">
                  {getDailyColor()}
                </span>
              </div>
            </div>

            {/* Category Weights Section */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Category Weights</h4>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.map(category => (
                  <div key={category.name} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{category.name}</span>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={categoryWeights[category.name] || category.weight}
                        onChange={(e) => updateCategoryWeight(category.name, parseInt(e.target.value))}
                        className="w-16 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-xs text-gray-500 w-6">
                        {categoryWeights[category.name] || category.weight}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activities List */}
            <div className="space-y-4">
              {localActivities.map((activity, index) => (
                <div key={activity.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-12 gap-3 items-start">
                    {/* Activity Name */}
                    <div className="col-span-5">
                      <label className="text-xs font-medium text-gray-700 block mb-1">Activity</label>
                      <input
                        type="text"
                        placeholder="Activity name..."
                        value={activity.name}
                        onChange={(e) => updateActivity(activity.id, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>

                    {/* Category Selection */}
                    <div className="col-span-3">
                      <label className="text-xs font-medium text-gray-700 block mb-1">Category</label>
                      <select
                        value={activity.category}
                        onChange={(e) => updateActivity(activity.id, 'category', e.target.value)}
                        className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat.name} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Weight Display */}
                    <div className="col-span-2">
                      <label className="text-xs font-medium text-gray-700 block mb-1">Weight</label>
                      <div className="px-2 py-2 bg-gray-50 rounded text-sm text-center font-medium">
                        {activity.weight}/10
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="col-span-2 flex items-end justify-end space-x-2">
                      <div
                        className="w-6 h-6 rounded border border-gray-200"
                        style={{ backgroundColor: getThemeColor(theme, activity.intensity) }}
                        title={`${activity.intensity}% intensity`}
                      />
                      <button
                        onClick={() => removeActivity(activity.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Intensity Slider */}
                  <div className="mt-3">
                    <IntensitySlider
                      value={activity.intensity}
                      onChange={(value) => updateActivity(activity.id, 'intensity', value)}
                      theme={theme}
                    />
                  </div>
                </div>
              ))}

              {/* Add Activity Button */}
              <button
                onClick={addActivity}
                className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-5 h-5 text-gray-400" />
                <span className="text-gray-600 font-medium">Add Activity</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Activities
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}

export default ActivityModal