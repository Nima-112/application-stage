'use client';

import { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { UserRole } from '@/types';

interface MainLayoutProps {
  children: ReactNode;
  userRole?: UserRole;
  userName?: string;
  userImage?: string;
}

export default function MainLayout({ children, userRole, userName, userImage }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar userRole={userRole} userName={userName} userImage={userImage} />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}