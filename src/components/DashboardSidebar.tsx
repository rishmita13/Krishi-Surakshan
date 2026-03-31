
"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Camera, 
  ClipboardList, 
  Bug, 
  FlaskConical, 
  Brain, 
  Landmark, 
  Sprout,
  X,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./LanguageProvider";

interface DashboardSidebarProps {
  onClose?: () => void;
  className?: string;
}

export function DashboardSidebar({ onClose, className }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [farmerName, setFarmerName] = useState("Rajesh Singh");

  useEffect(() => {
    const loadName = () => {
      const savedName = localStorage.getItem("farmerName");
      if (savedName) setFarmerName(savedName);
    };

    loadName();

    const handleProfileUpdate = (e: any) => {
      if (e.detail) setFarmerName(e.detail);
    };

    window.addEventListener("profile-updated" as any, handleProfileUpdate);
    return () => window.removeEventListener("profile-updated" as any, handleProfileUpdate);
  }, []);

  const MENU_ITEMS = [
    { icon: LayoutDashboard, label: t.dashboard, href: "/dashboard" },
    { icon: Camera, label: t.scanCrop, href: "/scan" },
    { icon: ClipboardList, label: t.myReports, href: "/history" },
    { icon: Bug, label: t.pestDetection, href: "/pest-detection" },
    { icon: FlaskConical, label: t.fertilizerGuide, href: "/fertilizer" },
    { icon: Brain, label: t.smartAdvice, href: "/advisor" },
    { icon: Landmark, label: t.govtSchemes, href: "/schemes" },
    { icon: Settings, label: t.settings, href: "/settings" },
  ];

  const handleNav = (href: string) => {
    router.push(href);
    if (onClose) onClose();
  };

  return (
    <aside className={cn("flex w-full lg:w-72 flex-col bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 h-full z-50", className)}>
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => handleNav("/")}>
          <div className="bg-primary p-3 rounded-2xl text-white shadow-lg shadow-primary/30">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <span className="font-black text-2xl tracking-tighter text-slate-800 dark:text-white block">AgroDoctor</span>
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Precision AI</span>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden rounded-full">
            <X className="w-6 h-6" />
          </Button>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <div 
              key={item.href} 
              onClick={() => handleNav(item.href)}
              className="cursor-pointer"
            >
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-black transition-all group relative",
                  isActive 
                    ? "bg-primary text-white shadow-xl shadow-primary/20" 
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-primary dark:hover:text-primary"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-primary")} />
                {item.label}
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1.5 h-8 bg-white rounded-r-full"
                  />
                )}
              </motion.div>
            </div>
          );
        })}
      </nav>

      <div className="p-6">
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800">
          <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center font-black text-primary text-lg border-2 border-white dark:border-slate-800 uppercase">
            {farmerName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-black truncate text-slate-800 dark:text-white">{farmerName}</p>
            <p className="text-[10px] text-primary font-black uppercase tracking-wider">{t.premiumFarmer}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
