'use client';

import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null; // or a loading spinner
  }

  return (
    <div className="min-h-screen flex">
      {/* TODO: Sidebar component */}
      <aside className="w-64 bg-card border-r hidden md:block">
        <div className="p-4 font-bold text-xl">Food Menu</div>
        {/* Add navigation items */}
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        {/* TODO: Header component */}
        <header className="h-16 border-b bg-card flex items-center px-6">
          <h2 className="font-medium">Dashboard</h2>
        </header>

        <div className="flex-1 p-6 bg-muted/30">
          {children}
        </div>
      </main>
    </div>
  );
}