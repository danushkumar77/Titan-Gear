import React from 'react';
import AdminSidebar from '@/components/AdminSidebar';

export const metadata = {
  title: "Admin Panel | Titan Gear Platform",
  description: "Manage catalog products, shopping orders, sports categories, user memberships, homepage promotions and review approvals.",
};

export default function AdminLayout({ children }) {
  return (
    <div className="flex bg-slate-50 text-slate-905 dark:bg-slate-950 dark:text-slate-100 min-h-screen">
      {/* Sidebar fixed menu */}
      <AdminSidebar />
      
      {/* Scrollable contents column */}
      <main className="flex-1 pl-64 min-h-screen flex flex-col">
        <div className="flex-1 p-8 sm:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
