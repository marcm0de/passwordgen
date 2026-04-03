'use client';

import { usePasswordStore } from '@/lib/store';
import { Moon, Sun } from 'lucide-react';

export default function DarkModeToggle() {
  const { darkMode, toggleDarkMode } = usePasswordStore();

  return (
    <button
      onClick={toggleDarkMode}
      className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
      title={darkMode ? 'Light mode' : 'Dark mode'}
    >
      {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
