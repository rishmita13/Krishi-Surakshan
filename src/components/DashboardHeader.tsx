
"use client";

import React, { useState, useEffect } from "react";
import { Languages, Search, MapPin, Menu, Phone, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [farmerName, setFarmerName] = useState("Farmer Rajesh");
  const [farmerPhone, setFarmerPhone] = useState("");
  const [location, setLocation] = useState("Punjab");

  useEffect(() => {
    const loadProfile = () => {
      const savedName = localStorage.getItem("farmerName");
      const savedPhone = localStorage.getItem("farmerPhone");
      const savedLocation = localStorage.getItem("farmerLocation");
      
      if (savedName) setFarmerName(savedName);
      if (savedPhone) setFarmerPhone(savedPhone);
      if (savedLocation) setLocation(savedLocation);
    };

    loadProfile();

    const handleProfileUpdate = (e: any) => {
      if (e.detail) setFarmerName(e.detail);
    };

    const handlePhoneUpdate = (e: any) => {
      if (e.detail) setFarmerPhone(e.detail);
    };

    const handleLocationUpdate = (e: any) => {
      if (e.detail) setLocation(e.detail);
    };

    window.addEventListener("profile-updated" as any, handleProfileUpdate);
    window.addEventListener("phone-updated" as any, handlePhoneUpdate);
    window.addEventListener("location-updated" as any, handleLocationUpdate);
    
    return () => {
      window.removeEventListener("profile-updated" as any, handleProfileUpdate);
      window.removeEventListener("phone-updated" as any, handlePhoneUpdate);
      window.removeEventListener("location-updated" as any, handleLocationUpdate);
    };
  }, []);

  return (
    <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <Button variant="ghost" size="icon" className="lg:hidden rounded-full hover:bg-slate-100 dark:hover:bg-slate-800" onClick={onMenuClick}>
          <Menu className="w-6 h-6" />
        </Button>
        
        <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-5 h-12 w-full max-w-lg border-2 border-transparent focus-within:border-primary/20 transition-all">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input 
            type="text" 
            placeholder={t.searchPlaceholder} 
            className="bg-transparent border-none focus:ring-0 text-sm w-full font-bold outline-none text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-full bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="rounded-full gap-2 font-bold px-4 hover:bg-slate-50 dark:hover:bg-slate-800">
              <Languages className="w-4 h-4 text-primary" />
              <span className="uppercase text-xs">{language}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-2xl dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800">English</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('hi')} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800">हिन्दी (Hindi)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('bn')} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800">বাংলা (Bengali)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-2 hidden sm:block"></div>

        <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-bold leading-none dark:text-slate-200">{farmerName}</p>
            <div className="flex flex-col items-end gap-0.5 mt-1">
              <p className="text-[9px] text-muted-foreground font-black uppercase flex items-center justify-end gap-1">
                <MapPin className="w-2 h-2" /> {location}
              </p>
              {farmerPhone && (
                <p className="text-[9px] text-primary font-black uppercase flex items-center justify-end gap-1">
                  <Phone className="w-2 h-2" /> {farmerPhone}
                </p>
              )}
            </div>
          </div>
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${farmerName}`} />
            <AvatarFallback>{farmerName.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
