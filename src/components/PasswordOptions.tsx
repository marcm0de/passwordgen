'use client';

import { usePasswordStore } from '@/lib/store';
import { motion } from 'framer-motion';

export default function PasswordOptions() {
  const { options, setOption } = usePasswordStore();

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{label}</span>
      <div
        className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-600'}`}
        onClick={() => onChange(!checked)}
      >
        <motion.div
          className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow"
          animate={{ left: checked ? '22px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    </label>
  );

  return (
    <div className="space-y-5">
      {/* Mode selector */}
      <div>
        <label className="block text-sm text-gray-400 mb-2">Mode</label>
        <div className="grid grid-cols-3 gap-2">
          {(['random', 'pronounceable', 'passphrase'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setOption('mode', mode)}
              className={`px-3 py-2 rounded-lg text-sm capitalize transition-colors ${
                options.mode === mode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Length slider (not for passphrase) */}
      {options.mode !== 'passphrase' ? (
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Length</span>
            <span className="text-white font-mono">{options.length}</span>
          </div>
          <input
            type="range"
            min={8}
            max={128}
            value={options.length}
            onChange={(e) => setOption('length', Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>8</span>
            <span>128</span>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Word Count</span>
            <span className="text-white font-mono">{options.wordCount}</span>
          </div>
          <input
            type="range"
            min={4}
            max={8}
            value={options.wordCount}
            onChange={(e) => setOption('wordCount', Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>4</span>
            <span>8</span>
          </div>
        </div>
      )}

      {/* Character toggles (only for random mode) */}
      {options.mode === 'random' && (
        <div className="space-y-3 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
          <span className="text-sm text-gray-400">Characters</span>
          <Toggle label="Uppercase (A-Z)" checked={options.uppercase} onChange={(v) => setOption('uppercase', v)} />
          <Toggle label="Lowercase (a-z)" checked={options.lowercase} onChange={(v) => setOption('lowercase', v)} />
          <Toggle label="Numbers (0-9)" checked={options.numbers} onChange={(v) => setOption('numbers', v)} />
          <Toggle label="Symbols (!@#$)" checked={options.symbols} onChange={(v) => setOption('symbols', v)} />
        </div>
      )}
    </div>
  );
}
