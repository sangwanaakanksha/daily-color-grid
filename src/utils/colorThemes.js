// GitHub-style color theme definitions
export const colorThemes = {
    green: {
      name: 'GitHub Green',
      shades: [
        '#f0fdf4', // 0% - lightest
        '#dcfce7', // 20%
        '#bbf7d0', // 40% 
        '#86efac', // 60%
        '#4ade80', // 80%
        '#22c55e', // 100% - darkest
      ]
    },
    
    blue: {
      name: 'Ocean Blue',
      shades: [
        '#eff6ff', // 0%
        '#dbeafe', // 20%
        '#93c5fd', // 40%
        '#60a5fa', // 60%
        '#3b82f6', // 80%
        '#1d4ed8', // 100%
      ]
    },
    
    purple: {
      name: 'Royal Purple',
      shades: [
        '#faf5ff', // 0%
        '#e9d5ff', // 20%
        '#c4b5fd', // 40%
        '#a78bfa', // 60%
        '#8b5cf6', // 80%
        '#6d28d9', // 100%
      ]
    }
  };
  
  // Get color from theme based on intensity (0-100%)
  export const getThemeColor = (themeName, intensity) => {
    const theme = colorThemes[themeName];
    if (!theme) return '#f3f4f6'; // default gray
    
    // Map intensity (0-100) to shade index (0-5)
    const shadeIndex = Math.floor((intensity / 100) * (theme.shades.length - 1));
    return theme.shades[Math.max(0, Math.min(shadeIndex, theme.shades.length - 1))];
  };
  
  // Calculate daily color from activities
  export const calculateDailyColor = (activities, themeName) => {
    if (!activities || activities.length === 0) {
      return getThemeColor(themeName, 0); // Return lightest shade
    }
    
    let totalWeightedIntensity = 0;
    let totalWeight = 0;
    
    activities.forEach(activity => {
      const intensity = activity.intensity || 0;
      const weight = activity.weight || 1;
      totalWeightedIntensity += intensity * weight;
      totalWeight += weight;
    });
    
    const averageIntensity = totalWeight > 0 ? totalWeightedIntensity / totalWeight : 0;
    return getThemeColor(themeName, averageIntensity);
  };