# PasswordGen 🔑

A secure password generator with strength analysis, bulk generation, and history tracking. Built with the Web Crypto API for cryptographically strong randomness — all client-side.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)

## Features

- **Cryptographically Secure** — Uses Web Crypto API (`crypto.getRandomValues`) for true randomness
- **Customizable Options** — Length, uppercase, lowercase, numbers, symbols, exclude ambiguous characters
- **Strength Meter** — Visual password strength indicator with entropy calculation
- **Bulk Generation** — Generate multiple passwords at once
- **Password History** — Track previously generated passwords (stored locally)
- **One-Click Copy** — Copy any password to clipboard instantly
- **Dark/Light Mode** — Toggle between themes
- **100% Client-Side** — No data ever leaves your browser

## Screenshot

<!-- Add a screenshot here -->
![PasswordGen Screenshot](screenshot.png)

## Getting Started

```bash
git clone https://github.com/marcm0de/passwordgen.git
cd passwordgen
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Zustand](https://zustand-demo.pmnd.rs/) (State Management + Persistence)
- [Framer Motion](https://www.framer.com/motion/) (Animations)
- [Lucide React](https://lucide.dev/) (Icons)
- Web Crypto API (browser-native)

## Security

All password generation happens in your browser using the Web Crypto API. No passwords are transmitted, stored remotely, or logged. History is saved in localStorage only.

## License

[MIT](LICENSE)
