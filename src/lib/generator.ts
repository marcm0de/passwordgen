import { getSecureRandom, shuffleArray } from './crypto';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

const CONSONANTS = 'bcdfghjklmnpqrstvwxyz';
const VOWELS = 'aeiou';

// Common English words for passphrase generation (200 words)
const WORD_LIST = [
  'apple','arrow','beach','blend','brave','brick','brush','candy','chain','charm',
  'chess','cliff','cloud','coral','crane','crisp','dance','delta','dream','drift',
  'eagle','earth','ember','fable','feast','flame','flash','flora','frost','ghost',
  'glade','gleam','globe','grace','grape','grove','haven','heart','honor','ivory',
  'jewel','knight','lemon','light','lunar','magic','maple','marsh','medal','melody',
  'metal','noble','ocean','olive','opera','orbit','pearl','petal','piano','pilot',
  'pixel','plume','polar','prism','pulse','queen','quest','raven','ridge','river',
  'robin','royal','salsa','scale','scout','shade','sharp','shell','shine','sight',
  'silk','silver','solar','spice','spine','spirit','spoke','spray','staff','stage',
  'steam','steel','stone','storm','sugar','sweep','swift','table','thorn','tiger',
  'tower','trace','trail','trend','trust','tulip','ultra','unity','urban','vapor',
  'vault','verse','vigor','vivid','voice','water','wheat','wilds','wings','world',
  'yacht','youth','zebra','agate','bloom','blaze','cedar','chalk','cider','comet',
  'crown','depth','diver','dwell','ember','epoch','fjord','forge','frost','glyph',
  'haven','index','joker','karma','latch','lotus','mango','nexus','omega','oxide',
  'plaza','quota','relay','salon','tempo','umbra','vivid','waltz','xenon','yield',
  'almond','bamboo','candle','dagger','falcon','garden','harbor','island','jacket',
  'lantern','mellow','nectar','oracle','parrot','quartz','ripple','saddle','temple',
  'velvet','wander','anchor','basket','copper','donkey','engine','forest','goblet',
  'helmet','insect','jungle','kitten','lizard','mirror','napkin','oyster','pepper',
];

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  mode: 'random' | 'pronounceable' | 'passphrase';
  wordCount: number;
}

export function generatePassword(options: PasswordOptions): string {
  if (options.mode === 'pronounceable') {
    return generatePronounceable(options.length);
  }
  if (options.mode === 'passphrase') {
    return generatePassphrase(options.wordCount);
  }
  return generateRandom(options);
}

function generateRandom(options: PasswordOptions): string {
  let charset = '';
  const required: string[] = [];

  if (options.uppercase) {
    charset += UPPERCASE;
    required.push(UPPERCASE[getSecureRandom(UPPERCASE.length)]);
  }
  if (options.lowercase) {
    charset += LOWERCASE;
    required.push(LOWERCASE[getSecureRandom(LOWERCASE.length)]);
  }
  if (options.numbers) {
    charset += NUMBERS;
    required.push(NUMBERS[getSecureRandom(NUMBERS.length)]);
  }
  if (options.symbols) {
    charset += SYMBOLS;
    required.push(SYMBOLS[getSecureRandom(SYMBOLS.length)]);
  }

  if (charset.length === 0) {
    charset = LOWERCASE;
  }

  const remaining = options.length - required.length;
  const chars = [...required];
  for (let i = 0; i < remaining; i++) {
    chars.push(charset[getSecureRandom(charset.length)]);
  }

  return shuffleArray(chars).join('');
}

function generatePronounceable(length: number): string {
  let result = '';
  let useConsonant = getSecureRandom(2) === 0;

  for (let i = 0; i < length; i++) {
    if (useConsonant) {
      result += CONSONANTS[getSecureRandom(CONSONANTS.length)];
    } else {
      result += VOWELS[getSecureRandom(VOWELS.length)];
    }
    useConsonant = !useConsonant;
  }

  return result;
}

function generatePassphrase(wordCount: number): string {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    words.push(WORD_LIST[getSecureRandom(WORD_LIST.length)]);
  }
  return words.join('-');
}

export function calculateEntropy(password: string, options: PasswordOptions): number {
  if (options.mode === 'passphrase') {
    // Each word chosen from WORD_LIST
    return Math.round(options.wordCount * Math.log2(WORD_LIST.length));
  }

  let poolSize = 0;
  if (options.mode === 'pronounceable') {
    poolSize = CONSONANTS.length + VOWELS.length;
  } else {
    if (options.uppercase) poolSize += UPPERCASE.length;
    if (options.lowercase) poolSize += LOWERCASE.length;
    if (options.numbers) poolSize += NUMBERS.length;
    if (options.symbols) poolSize += SYMBOLS.length;
    if (poolSize === 0) poolSize = LOWERCASE.length;
  }

  return Math.round(password.length * Math.log2(poolSize));
}

export type Strength = 'weak' | 'fair' | 'strong' | 'very strong';

export function getStrength(entropy: number): Strength {
  if (entropy < 36) return 'weak';
  if (entropy < 60) return 'fair';
  if (entropy < 80) return 'strong';
  return 'very strong';
}

export function getStrengthColor(strength: Strength): string {
  switch (strength) {
    case 'weak': return 'bg-red-500';
    case 'fair': return 'bg-orange-500';
    case 'strong': return 'bg-yellow-500';
    case 'very strong': return 'bg-green-500';
  }
}

export function getStrengthPercent(strength: Strength): number {
  switch (strength) {
    case 'weak': return 25;
    case 'fair': return 50;
    case 'strong': return 75;
    case 'very strong': return 100;
  }
}

export function estimateCrackTime(entropy: number): string {
  // Assume 10 billion guesses per second (modern GPU cluster)
  const guessesPerSecond = 1e10;
  const totalGuesses = Math.pow(2, entropy);
  const seconds = totalGuesses / guessesPerSecond / 2; // average case

  if (seconds < 1) return 'instantly';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 1000) return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 31536000 * 1e6) return `${Math.round(seconds / 31536000 / 1000)}k years`;
  if (seconds < 31536000 * 1e9) return `${Math.round(seconds / 31536000 / 1e6)}M years`;
  return `${(seconds / 31536000 / 1e9).toExponential(1)} billion years`;
}
