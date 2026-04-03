'use client';

import { usePasswordStore } from '@/lib/store';
import { Copy, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BulkGenerate() {
  const { bulkPasswords, bulkGenerate, copyToClipboard } = usePasswordStore();

  return (
    <div className="space-y-3">
      <button
        onClick={bulkGenerate}
        className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition-colors text-sm font-medium"
      >
        <Zap size={16} />
        Generate 10 Passwords
      </button>

      {bulkPasswords.length > 0 && (
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          <AnimatePresence>
            {bulkPasswords.map((pw, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2 p-2.5 bg-gray-800/50 rounded-lg border border-gray-700"
              >
                <span className="text-xs text-gray-500 w-6">{i + 1}.</span>
                <span className="flex-1 font-mono text-sm truncate">{pw}</span>
                <button
                  onClick={() => copyToClipboard(pw)}
                  className="p-1.5 hover:bg-gray-700 rounded transition-colors shrink-0"
                  title="Copy"
                >
                  <Copy size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
