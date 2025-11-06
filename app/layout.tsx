import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Agentic Resume Tailor',
  description: 'Auto-tailor your resume to job descriptions via WhatsApp',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
