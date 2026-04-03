import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PasswordOptions, generatePassword, calculateEntropy } from './generator';

export interface HistoryEntry {
  password: string;
  timestamp: number;
  entropy: number;
  mode: string;
}

interface PasswordStore {
  // Current password
  password: string;
  entropy: number;

  // Options
  options: PasswordOptions;

  // History
  history: HistoryEntry[];

  // Bulk
  bulkPasswords: string[];

  // Toast
  toastMessage: string;
  toastVisible: boolean;

  // Dark mode
  darkMode: boolean;

  // Actions
  generate: () => void;
  setOption: <K extends keyof PasswordOptions>(key: K, value: PasswordOptions[K]) => void;
  copyToClipboard: (text?: string) => void;
  clearHistory: () => void;
  bulkGenerate: () => void;
  toggleDarkMode: () => void;
  showToast: (message: string) => void;
  hideToast: () => void;
}

const defaultOptions: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  mode: 'random',
  wordCount: 4,
};

export const usePasswordStore = create<PasswordStore>()(
  persist(
    (set, get) => ({
      password: '',
      entropy: 0,
      options: defaultOptions,
      history: [],
      bulkPasswords: [],
      toastMessage: '',
      toastVisible: false,
      darkMode: true,

      generate: () => {
        const { options } = get();
        const password = generatePassword(options);
        const entropy = calculateEntropy(password, options);
        const entry: HistoryEntry = {
          password,
          timestamp: Date.now(),
          entropy,
          mode: options.mode,
        };
        set((state) => ({
          password,
          entropy,
          history: [entry, ...state.history].slice(0, 20),
        }));
      },

      setOption: (key, value) => {
        set((state) => ({
          options: { ...state.options, [key]: value },
        }));
      },

      copyToClipboard: async (text?: string) => {
        const content = text ?? get().password;
        if (!content) return;
        try {
          await navigator.clipboard.writeText(content);
          get().showToast('Copied to clipboard!');
        } catch {
          get().showToast('Failed to copy');
        }
      },

      clearHistory: () => set({ history: [] }),

      bulkGenerate: () => {
        const { options } = get();
        const passwords: string[] = [];
        for (let i = 0; i < 10; i++) {
          passwords.push(generatePassword(options));
        }
        set({ bulkPasswords: passwords });
      },

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      showToast: (message: string) => {
        set({ toastMessage: message, toastVisible: true });
        setTimeout(() => {
          set({ toastVisible: false });
        }, 2000);
      },

      hideToast: () => set({ toastVisible: false }),
    }),
    {
      name: 'passwordgen-storage',
      partialize: (state) => ({
        history: state.history,
        darkMode: state.darkMode,
        options: state.options,
      }),
    }
  )
);
