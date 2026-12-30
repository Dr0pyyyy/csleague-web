import type { ReactNode } from 'react';
import './globals.css';

// <html> vykresluje až app/[locale]/layout.tsx, protože záleží na jazyce.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
