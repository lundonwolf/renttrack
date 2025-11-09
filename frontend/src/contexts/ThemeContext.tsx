/**
 * Theme Context
 * Manages application theme (mode and primary color)
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';

interface ThemeContextType {
  mode: 'light' | 'dark';
  primaryColor: string;
  setTheme: (mode: 'light' | 'dark', primaryColor: string) => void;
  toggleMode: () => void;
  loading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [primaryColor, setPrimaryColor] = useState<string>('blue');
  const [loading, setLoading] = useState(true);

  // Color mappings for Tailwind classes
  const colorMap: Record<string, { light: string; dark: string }> = {
    blue: { light: '#2563eb', dark: '#3b82f6' },
    indigo: { light: '#4f46e5', dark: '#6366f1' },
    purple: { light: '#7c3aed', dark: '#8b5cf6' },
    pink: { light: '#db2777', dark: '#ec4899' },
    red: { light: '#dc2626', dark: '#ef4444' },
    orange: { light: '#ea580c', dark: '#f97316' },
    amber: { light: '#d97706', dark: '#f59e0b' },
    green: { light: '#16a34a', dark: '#22c55e' },
    teal: { light: '#0d9488', dark: '#14b8a6' },
    cyan: { light: '#0891b2', dark: '#06b6d4' },
  };

  // Load theme settings from backend
  useEffect(() => {
    loadThemeSettings();
  }, []);

  // Apply theme to document
  useEffect(() => {
    applyTheme();
  }, [mode, primaryColor]);

  const loadThemeSettings = async () => {
    try {
      const settings = await api.getSettingsByCategory('theme');
      setMode(settings.mode || 'light');
      setPrimaryColor(settings.primaryColor || 'blue');
    } catch (error) {
      console.error('Failed to load theme settings:', error);
      // Use defaults on error
      setMode('light');
      setPrimaryColor('blue');
    } finally {
      setLoading(false);
    }
  };

  const applyTheme = () => {
    const root = document.documentElement;
    
    // Apply dark mode class
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Get color values
    const colors = colorMap[primaryColor] || colorMap.blue;
    const primaryValue = mode === 'dark' ? colors.dark : colors.light;

    // Set CSS custom properties for primary color
    root.style.setProperty('--color-primary', primaryValue);
    
    // Calculate lighter and darker shades
    const lighterShade = adjustColor(primaryValue, 20);
    const darkerShade = adjustColor(primaryValue, -20);
    
    root.style.setProperty('--color-primary-light', lighterShade);
    root.style.setProperty('--color-primary-dark', darkerShade);
  };

  const adjustColor = (color: string, percent: number): string => {
    // Convert hex to RGB
    const num = parseInt(color.replace('#', ''), 16);
    const r = (num >> 16) + percent;
    const g = ((num >> 8) & 0x00ff) + percent;
    const b = (num & 0x0000ff) + percent;

    // Clamp values
    const clamp = (val: number) => Math.min(255, Math.max(0, val));

    // Convert back to hex
    return `#${((clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).padStart(6, '0')}`;
  };

  const setTheme = (newMode: 'light' | 'dark', newPrimaryColor: string) => {
    setMode(newMode);
    setPrimaryColor(newPrimaryColor);
  };

  const toggleMode = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
  };

  return (
    <ThemeContext.Provider value={{ mode, primaryColor, setTheme, toggleMode, loading }}>
      {children}
    </ThemeContext.Provider>
  );
};
