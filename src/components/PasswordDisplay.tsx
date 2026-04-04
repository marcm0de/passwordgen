'use client';

import { usePasswordStore } from '@/lib/store';
import { getStrength, getStrengthPercent, estimateCrackTime, Strength } from '@/lib/generator';
import { Copy, RefreshCw, Shield, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';
import { motion } from 'framer-motion';

function StrengthIcon({ strength }: { strength: Strength }) {
  const props = { size: 18, className: "shrink-0" };
  switch (strength) {
    case 'weak': return <ShieldX {...props} className="shrink-0 text-red-400" />;
    case 'fair': return <ShieldAlert {...props} className="shrink-0 text-orange-400" />;
    case 'strong': return <Shield {...props} className="shrink-0 text-yellow-400" />;
    case 'very strong': return <ShieldCheck {...props} className="shrink-0 text-green-400" />;
  }
}

function StrengthMeter({ strength, entropy }: { strength: Strength; entropy: number }) {
  const segments = 4;
  const filled = strength === 'weak' ? 1 : strength === 'fair' ? 2 : strength === 'strong' ? 3 : 4;

  const segmentColors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-yellow-500',
    'bg-green-500',
  ];

  const strengthLabels: Record<Strength, { label: string; color: string }> = {
    weak: { label: 'Weak', color: 'text-red-400' },
    fair: { label: 'Fair', color: 'text-orange-400' },
    strong: { label: 'Strong', color: 'text-yellow-400' },
    'very strong': { label: 'Very Strong', color: 'text-green-400' },
  };

  const { label, color } = strengthLabels[strength];

  return (
    <div className="space-y-2">
      {/* Segmented bar */}
      <div className="flex gap-1.5">
        {Array.from({ length: segments }).map((_, i) => (
          <motion.div
            key={i}
            className={`h-2 flex-1 rounded-full ${
              i < filled ? segmentColors[i] : 'bg-gray-700'
            }`}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{
              scaleX: 1,
              opacity: i < filled ? 1 : 0.3,
            }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            style={{ transformOrigin: 'left' }}
          />
        ))}
      </div>

      {/* Label + stats row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StrengthIcon strength={strength} />
          <motion.span
            key={strength}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-sm font-semibold ${color}`}
          >
            {label}
          </motion.span>
        </div>
        <span className="text-xs text-gray-500 font-mono">{entropy} bits entropy</span>
      </div>
    </div>
  );
}

export default function PasswordDisplay() {
  const { password, entropy, generate, copyToClipboard } = usePasswordStore();
  const strength = getStrength(entropy);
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
          className="space-y-3"
        >
          <StrengthMeter strength={strength} entropy={entropy} />

          {/* Crack time badge */}
          <motion.div
            key={crackTime}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700"
          >
            <span className="text-xs text-gray-400">Time to crack:</span>
            <span className={`text-sm font-bold ${
              strength === 'weak' ? 'text-red-400' :
              strength === 'fair' ? 'text-orange-400' :
              strength === 'strong' ? 'text-yellow-400' :
              'text-green-400'
            }`}>
              {crackTime}
            </span>
            <span className="text-[10px] text-gray-600 ml-auto">@ 10B guesses/sec</span>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
