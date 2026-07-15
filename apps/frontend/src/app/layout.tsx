import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Serenity — Private AI Sanctuary',
  description: 'A private space for emotional reflection, growth, and healing.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}