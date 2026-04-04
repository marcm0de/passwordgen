'use client';

import { useEffect, useState } from 'react';
import { usePasswordStore } from '@/lib/store';
import PasswordDisplay from '@/components/PasswordDisplay';
import PasswordOptions from '@/components/PasswordOptions';
import PasswordHistory from '@/components/PasswordHistory';
import BulkGenerate from '@/components/BulkGenerate';
import Toast from '@/components/Toast';
import DarkModeToggle from '@/components/DarkModeToggle';
import StrengthChecker from '@/components/StrengthChecker';
import { Shield } from 'lucide-react';

export default function Home() {
  const { darkMode, generate } = usePasswordStore();
  const [activeTab, setActiveTab] = useState<'single' | 'bulk' | 'history' | 'checker'>('single');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    generate();
  }, [generate]);

  if (!mounted) return null;

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-950 text-white transition-colors dark:bg-gray-950">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-xl">
                <Shield size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">PasswordGen</h1>
                <p className="text-sm text-gray-400">Secure password generator</p>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Password Display */}
          <div className="mb-6">
            <PasswordDisplay />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-gray-800/50 p-1 rounded-lg">
            {(['single', 'bulk', 'history', 'checker'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'single' ? 'Options' : tab === 'checker' ? 'Checker' : tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            {activeTab === 'single' && <PasswordOptions />}
            {activeTab === 'bulk' && <BulkGenerate />}
            {activeTab === 'history' && <PasswordHistory />}
            {activeTab === 'checker' && <StrengthChecker />}
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-gray-600 mt-8">
            Uses Web Crypto API for cryptographically secure randomness
          </p>
        </div>

        <Toast />
      </div>
    </div>
  );
}
