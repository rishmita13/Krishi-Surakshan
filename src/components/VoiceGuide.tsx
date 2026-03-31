
"use client";

import React, { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./LanguageProvider";

export const VoiceGuide: React.FC<{ text?: string }> = ({ text }) => {
  const { t } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window);
  }, []);

  const speak = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text || t.voiceGuide);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  if (!isSupported) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full bg-secondary text-primary hover:bg-primary/20"
      onClick={speak}
    >
      {isSpeaking ? <Volume2 className="animate-pulse" /> : <Volume2 />}
    </Button>
  );
};
