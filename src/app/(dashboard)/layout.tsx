
"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { LanguageProvider } from "@/components/LanguageProvider";
import { VoiceChatbot } from "@/components/VoiceChatbot";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Automatically stop AI speech when navigating between features
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [pathname]);

  return (
    <LanguageProvider>
      <div className="flex min-h-screen bg-background dark:bg-slate-950 font-body transition-colors duration-300">
        {/* Desktop Sidebar - Fixed */}
        <div className="hidden lg:block h-screen sticky top-0">
          <DashboardSidebar />
        </div>

        {/* Mobile Sidebar - Drawer */}
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetContent side="left" className="p-0 w-72 border-none dark:bg-slate-950">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation Menu</SheetTitle>
              <SheetDescription>
                Access different sections of the AgroDoctor farming platform.
              </SheetDescription>
            </SheetHeader>
            <DashboardSidebar onClose={() => setIsMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        
        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
          <DashboardHeader onMenuClick={() => setIsMobileMenuOpen(true)} />
          
          <main className="flex-1 overflow-y-auto relative bg-background dark:bg-slate-950/50">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="p-4 md:p-8 w-full mx-auto pb-24"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Global Floating Components */}
        <VoiceChatbot />
      </div>
    </LanguageProvider>
  );
}
