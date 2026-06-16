import "./globals.css";
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export const metadata = {
  title: "Titan Gear | Premium Sports E-Commerce Platform",
  description: "Gear up with elite sports equipment, athletic jerseys, high-performance shoes, and professional fitness accessories. Elevate your performance today.",
  keywords: "sports, cricket, football, running, fitness, gym, tennis, badminton, jerseys, shoes, shopping",
  authors: [{ name: "Titan Gear Team" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 selection:bg-primary selection:text-slate-950">

        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
