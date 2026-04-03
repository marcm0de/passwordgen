'use client';

import { usePasswordStore } from '@/lib/store';
import { getStrength, getStrengthColor, getStrengthPercent, estimateCrackTime } from '@/lib/generator';
import { Copy, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PasswordDisplay() {
  const { password, entropy, generate, copyToClipboard } = usePasswordStore();
  const strength = getStrength(entropy);
  const strengthColor = getStrengthColor(strength);
  const strengthPercent = getStrengthPercent(strength);
  const crackTime = estimateCrackTime(entropy);

  return (
    <div className="space-y-4">
      <div className="relative flex items-center gap-2">
        <div className="flex-1 bg-gray-800 rounded-lg p-4 font-mono text-lg break-all min-h-[60px] flex items-center border border-gray-700">
          {password || <span className="text-gray-500">Click generate...</span>}
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => copyToClipboard()}
            className="p-3 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
            title="Copy"
          >
            <Copy size={20} />
          </button>
          <button
            onClick={generate}
            className="p-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
            title="Generate"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {password && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          {/* Strength bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${strengthColor}`}
                initial={{ width: 0 }}
                animate={{ width: `${strengthPercent}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className={`text-sm font-medium capitalize ${
              strength === 'weak' ? 'text-red-400' :
              strength === 'fair' ? 'text-orange-400' :
              strength === 'strong' ? 'text-yellow-400' :
              'text-green-400'
            }`}>
              {strength}
            </span>
          </div>

          {/* Stats */}
          <div className="flex gap-4 text-sm text-gray-400">
            <span>Entropy: <strong className="text-gray-200">{entropy} bits</strong></span>
            <span>Crack time: <strong className="text-gray-200">{crackTime}</strong></span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
