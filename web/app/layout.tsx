import React from 'react';
import './globals.css';
import { SocketProvider } from '../context/SocketContext';

export const metadata = {
  title: 'Community Forum Chat',
  description: 'Real-time communication workspace',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-100 antialiased">
        <SocketProvider>
          {children}
        </SocketProvider>
      </body>
    </html>
  );
}