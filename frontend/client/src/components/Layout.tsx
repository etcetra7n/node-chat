import { ReactNode } from "react";
import { Navigation, MobileNav } from "./Navigation";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8 overflow-x-hidden">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
