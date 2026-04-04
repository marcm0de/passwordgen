'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Shield, ShieldAlert, ShieldCheck, ShieldX, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface PasswordAnalysis {
  length: number;
  entropy: number;
  strength: 'weak' | 'fair' | 'strong' | 'very strong';
  crackTime: string;
  charTypes: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  };
  issues: string[];
  tips: string[];
  score: number; // 0-100
}

const COMMON_PASSWORDS = [
  'password', '123456', '12345678', 'qwerty', 'abc123', 'monkey', 'master',
  'dragon', '111111', 'baseball', 'iloveyou', 'trustno1', 'sunshine', 'ashley',
  'football', 'shadow', 'michael', 'password1', 'password123', 'admin', 'letmein',
  'welcome', '1234567890', 'login', 'starwars', 'princess', 'whatever',
];

const COMMON_PATTERNS = [
  /^(.)\1+$/, // All same char
  /^(012|123|234|345|456|567|678|789|890)+/,  // Sequential numbers
  /^(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)+/i, // Sequential letters
  /^(qwerty|asdf|zxcv|qazwsx)/i, // Keyboard patterns
  /^(.+)\1+$/, // Repeated patterns
];

function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  const charTypes = {
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    numbers: /[0-9]/.test(password),
    symbols: /[^A-Za-z0-9]/.test(password),
  };

  // Calculate charset size
  let poolSize = 0;
  if (charTypes.uppercase) poolSize += 26;
  if (charTypes.lowercase) poolSize += 26;
  if (charTypes.numbers) poolSize += 10;
  if (charTypes.symbols) poolSize += 33;
  if (poolSize === 0) poolSize = 26;

  let entropy = Math.round(length * Math.log2(poolSize));

  // Penalize for known weaknesses
  const issues: string[] = [];
  const tips: string[] = [];

  // Check common passwords
  if (COMMON_PASSWORDS.includes(password.toLowerCase())) {
    issues.push('This is one of the most common passwords');
    entropy = Math.min(entropy, 5);
  }

  // Check patterns
  for (const pattern of COMMON_PATTERNS) {
    if (pattern.test(password)) {
      issues.push('Contains a predictable pattern');
      entropy = Math.round(entropy * 0.4);
      break;
    }
  }

  // Length checks
  if (length < 8) {
    issues.push('Too short — minimum 8 characters recommended');
  } else if (length < 12) {
    tips.push('Consider using 12+ characters for better security');
  }

  // Missing char types
  const typeCount = Object.values(charTypes).filter(Boolean).length;
  if (typeCount < 2) {
    issues.push('Only uses one character type');
  } else if (typeCount < 3) {
    tips.push('Adding more character types would improve strength');
  }

  if (!charTypes.uppercase) tips.push('Add uppercase letters (A-Z)');
  if (!charTypes.lowercase) tips.push('Add lowercase letters (a-z)');
  if (!charTypes.numbers && !charTypes.symbols) tips.push('Add numbers or symbols');

  // Check for dates
  if (/\b(19|20)\d{2}\b/.test(password)) {
    issues.push('Contains what looks like a year — avoid dates');
  }

  // Repeated chars
  if (/(.)\1{2,}/.test(password)) {
    issues.push('Contains repeated characters (e.g., "aaa")');
    entropy = Math.round(entropy * 0.7);
  }

  // Determine strength
  let strength: 'weak' | 'fair' | 'strong' | 'very strong';
  if (entropy < 36) strength = 'weak';
  else if (entropy < 60) strength = 'fair';
  else if (entropy < 80) strength = 'strong';
  else strength = 'very strong';

  // Crack time estimate (10 billion guesses/sec)
  const guessesPerSecond = 1e10;
  const totalGuesses = Math.pow(2, entropy);
  const seconds = totalGuesses / guessesPerSecond / 2;

  let crackTime: string;
  if (seconds < 1) crackTime = 'instantly';
  else if (seconds < 60) crackTime = `${Math.round(seconds)} seconds`;
  else if (seconds < 3600) crackTime = `${Math.round(seconds / 60)} minutes`;
  else if (seconds < 86400) crackTime = `${Math.round(seconds / 3600)} hours`;
  else if (seconds < 31536000) crackTime = `${Math.round(seconds / 86400)} days`;
  else if (seconds < 31536000 * 1000) crackTime = `${Math.round(seconds / 31536000)} years`;
  else if (seconds < 31536000 * 1e6) crackTime = `${Math.round(seconds / 31536000 / 1000)}k years`;
  else crackTime = 'centuries+';

  // Score 0-100
  const score = Math.min(100, Math.round(
    (Math.min(entropy, 100) / 100) * 60 +
    (typeCount / 4) * 20 +
    (Math.min(length, 20) / 20) * 20 -
    (issues.length * 15)
  ));

  if (issues.length === 0 && tips.length === 0) {
    tips.push('This password looks solid! 💪');
  }

  return {
    length,
    entropy,
    strength,
    crackTime,
    charTypes,
    issues,
    tips,
    score: Math.max(0, score),
  };
}

function StrengthIcon({ strength }: { strength: string }) {
  switch (strength) {
    case 'weak': return <ShieldX size={20} className="text-red-400" />;
    case 'fair': return <ShieldAlert size={20} className="text-orange-400" />;
    case 'strong': return <Shield size={20} className="text-yellow-400" />;
    case 'very strong': return <ShieldCheck size={20} className="text-green-400" />;
    default: return null;
  }
}

const strengthColors: Record<string, string> = {
  weak: 'text-red-400',
  fair: 'text-orange-400',
  strong: 'text-yellow-400',
  'very strong': 'text-green-400',
};

const strengthBgColors: Record<string, string> = {
  weak: 'bg-red-500',
  fair: 'bg-orange-500',
  strong: 'bg-yellow-500',
  'very strong': 'bg-green-500',
};

export default function StrengthChecker() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const analysis = useMemo(() => {
    if (!password) return null;
    return analyzePassword(password);
  }, [password]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Info size={16} className="text-gray-400" />
        <p className="text-sm text-gray-400">
          Paste an existing password to analyze its strength. Nothing leaves your browser.
        </p>
      </div>

      {/* Input */}
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Paste your password here..."
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 pr-12 text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div
            key={password}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Score circle + strength */}
            <div className="flex items-center gap-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
              {/* Score ring */}
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#374151" strokeWidth="6" />
                  <circle
                    cx="40" cy="40" r="34" fill="none"
                    className={strengthBgColors[analysis.strength]}
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${analysis.score * 2.136} 213.6`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-white">{analysis.score}</span>
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <StrengthIcon strength={analysis.strength} />
                  <span className={`text-lg font-bold capitalize ${strengthColors[analysis.strength]}`}>
                    {analysis.strength}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>{analysis.length} characters</span>
                  <span>{analysis.entropy} bits entropy</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-gray-500">Time to crack:</span>
                  <span className={`text-sm font-semibold ${strengthColors[analysis.strength]}`}>
                    {analysis.crackTime}
                  </span>
                </div>
              </div>
            </div>

            {/* Character composition */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Uppercase (A-Z)', active: analysis.charTypes.uppercase },
                { label: 'Lowercase (a-z)', active: analysis.charTypes.lowercase },
                { label: 'Numbers (0-9)', active: analysis.charTypes.numbers },
                { label: 'Symbols (!@#)', active: analysis.charTypes.symbols },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${
                    item.active
                      ? 'border-green-500/30 bg-green-500/10 text-green-400'
                      : 'border-gray-700 bg-gray-800/30 text-gray-500'
                  }`}
                >
                  {item.active ? <CheckCircle2 size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-gray-600" />}
                  {item.label}
                </div>
              ))}
            </div>

            {/* Issues */}
            {analysis.issues.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-red-400 flex items-center gap-1.5">
                  <AlertTriangle size={14} />
                  Issues
                </h4>
                {analysis.issues.map((issue, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    <span className="shrink-0 mt-0.5">⚠️</span>
                    {issue}
                  </div>
                ))}
              </div>
            )}

            {/* Tips */}
            {analysis.tips.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-blue-400 flex items-center gap-1.5">
                  <Info size={14} />
                  Tips
                </h4>
                {analysis.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
                    <span className="shrink-0 mt-0.5">💡</span>
                    {tip}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
