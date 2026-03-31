
"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Sprout, ChevronRight, Languages, Sparkles } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { VoiceChatbot } from "@/components/VoiceChatbot";

function LandingContent() {
  const { t, language, setLanguage } = useLanguage();
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-farmer');

  return (
    <div className="min-h-screen flex flex-col items-center overflow-x-hidden relative">
      {/* Background Image Hero */}
      <div className="absolute inset-0 z-0">
        <Image 
          src={heroImage?.imageUrl || "https://picsum.photos/seed/farmer1/1200/800"} 
          alt="Farmer background" 
          fill 
          priority
          className="object-cover"
          data-ai-hint="farmer field"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      </div>

      {/* Header */}
      <header className="w-full max-w-4xl px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 backdrop-blur-md p-2 rounded-2xl border border-white/20">
            <Sprout className="text-white w-6 h-6" />
          </div>
          <span className="font-black text-2xl tracking-tighter text-white drop-shadow-md">AgroDoctor</span>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} 
            className="rounded-full bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm border border-white/10 font-bold"
          >
            <Languages className="w-4 h-4 mr-2" />
            <span className="uppercase">{language}</span>
          </Button>
        </div>
      </header>

      {/* Hero Body */}
      <main className="flex-1 w-full max-w-4xl px-6 flex flex-col items-center justify-center text-center relative z-10 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-4"
        >
          <h1 className="text-6xl sm:text-7xl font-black text-white leading-tight drop-shadow-2xl">
            {t.title}
          </h1>
          <p className="text-xl sm:text-2xl text-white/90 font-medium max-w-lg mx-auto leading-relaxed drop-shadow-lg">
            {t.tagline}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <Link href="/login">
            <Button 
              size="lg" 
              className="h-20 px-12 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-xl big-button-shadow group transition-all"
            >
              <Sparkles className="mr-2 w-6 h-6" />
              {t.start}
              <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        {/* Floating Badges */}
        <div className="flex flex-wrap justify-center gap-4 mt-8 opacity-80">
          {['Free', 'AI-Powered', 'No Signup Required'].map((text) => (
            <span key={text} className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold px-4 py-2 rounded-full uppercase tracking-widest">
              {text}
            </span>
          ))}
        </div>
      </main>
      
      {/* Voice Assistant Bot */}
      <VoiceChatbot />

      <footer className="w-full text-center p-8 text-white/40 text-sm relative z-10">
        &copy; 2024 AgroDoctor AI • Helping Farmers Grow Better
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <LanguageProvider>
      <LandingContent />
    </LanguageProvider>
  );
}
