'use client';

import { useState } from 'react';
import { usePasswordStore } from '@/lib/store';
import { Copy, Eye, EyeOff, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PasswordHistory() {
  const { history, clearHistory, copyToClipboard } = usePasswordStore();
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const toggleReveal = (index: number) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const maskPassword = (pw: string) => '•'.repeat(Math.min(pw.length, 24));

  if (history.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No passwords generated yet
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-sm text-gray-400">History ({history.length}/20)</h3>
        <button
          onClick={clearHistory}
          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
        >
          <Trash2 size={14} />
          Clear
        </button>
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        <AnimatePresence>
          {history.map((entry, i) => (
            <motion.div
              key={entry.timestamp}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 p-3 bg-gray-800/50 rounded-lg border border-gray-700"
            >
              <div className="flex-1 font-mono text-sm truncate">
                {revealed.has(i) ? entry.password : maskPassword(entry.password)}
              </div>
              <span className="text-xs text-gray-500 capitalize shrink-0">{entry.mode}</span>
              <button
                onClick={() => toggleReveal(i)}
                className="p-1.5 hover:bg-gray-700 rounded transition-colors"
                title={revealed.has(i) ? 'Hide' : 'Show'}
              >
                {revealed.has(i) ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                onClick={() => copyToClipboard(entry.password)}
                className="p-1.5 hover:bg-gray-700 rounded transition-colors"
                title="Copy"
              >
                <Copy size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
