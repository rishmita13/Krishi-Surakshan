"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Mic, Send, Languages, Volume2, Loader2, Navigation, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "./LanguageProvider";
import { useRouter } from "next/navigation";
import { agroAssistant } from "@/ai/flows/assistant-flow";

type Message = {
  id: string;
  text: string;
  sender: "assistant" | "user";
};

export const VoiceChatbot: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Auto-detect lang for synthesis if possible, otherwise use app setting
    if (language === "hi") utterance.lang = "hi-IN";
    else if (language === "bn") utterance.lang = "bn-IN";
    else utterance.lang = "en-US";

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [language]);

  // Initial greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greeting = t.chatbotGreeting;
      setMessages([{ id: "1", text: greeting, sender: "assistant" }]);
      speak(greeting);
    }
  }, [isOpen, t, messages.length, speak]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), text, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      // Call the AI Assistant Flow
      const result = await agroAssistant({ text, language });
      
      const aiMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        text: result.response, 
        sender: "assistant" 
      };
      
      setMessages((prev) => [...prev, aiMsg]);
      speak(result.response);

      if (result.navigateTo) {
        setTimeout(() => {
          router.push(result.navigateTo!);
          setIsOpen(false);
        }, 2000);
      }
    } catch (error: any) {
      console.error("Assistant error:", error);
      
      // Surface raw technical error message as requested
      const technicalError = `Technical Error: ${error.message || "Unknown error occurred"}`;
      
      const errorMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        text: technicalError, 
        sender: "assistant" 
      };
      setMessages((prev) => [...prev, errorMsg]);
      speak("There was a technical error with the assistant.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    // Default to app language for recognition
    if (language === "hi") recognition.lang = "hi-IN";
    else if (language === "bn") recognition.lang = "bn-IN";
    else recognition.lang = "en-US";

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleSend(transcript);
    };

    recognition.start();
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[320px] sm:w-[380px]"
          >
            <Card className="flex flex-col h-[550px] overflow-hidden rounded-[2.5rem] shadow-2xl border-none ring-4 ring-primary/5 bg-white dark:bg-slate-900">
              {/* Header */}
              <div className="bg-primary p-6 flex justify-between items-center text-white">
                <div className="flex items-center gap-2">
                  <div className="bg-white/20 p-2 rounded-xl">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold tracking-tight">{t.chatbotTitle}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                    onClick={() => setLanguage(language === "en" ? "hi" : language === "hi" ? "bn" : "en")}
                  >
                    <Languages className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Chat area */}
              <ScrollArea className="flex-1 p-4 bg-slate-50/50 dark:bg-slate-950/50">
                <div className="flex flex-col gap-4">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: msg.sender === "user" ? 10 : -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] p-4 rounded-3xl text-sm shadow-sm font-medium ${
                          msg.sender === "user"
                            ? "bg-primary text-white rounded-tr-none"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      </div>
                    </div>
                  )}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              {/* Input area */}
              <div className="p-4 bg-white dark:bg-slate-900 border-t dark:border-slate-800 flex items-center gap-2">
                <Button
                  variant={isListening ? "destructive" : "secondary"}
                  size="icon"
                  className={`rounded-full shrink-0 w-12 h-12 shadow-sm ${isListening ? "animate-pulse" : ""}`}
                  onClick={toggleMic}
                  disabled={isLoading}
                >
                  <Mic className="w-6 h-6" />
                </Button>
                <input
                  type="text"
                  placeholder={language === "hi" ? "सवाल पूछें..." : language === "bn" ? "প্রশ্ন জিজ্ঞাসা করুন..." : "Ask anything..."}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend(inputText)}
                  className="flex-1 h-12 px-5 rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/30 border-none dark:text-white"
                  disabled={isLoading}
                />
                <Button
                  size="icon"
                  className="rounded-full shrink-0 w-12 h-12 shadow-md bg-primary"
                  onClick={() => handleSend(inputText)}
                  disabled={!inputText.trim() || isLoading}
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`h-16 w-16 text-white rounded-full flex items-center justify-center shadow-2xl z-50 transition-all ${
          isOpen ? "bg-slate-800 rotate-90" : "bg-primary big-button-shadow"
        }`}
      >
        {isOpen ? <X className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
        
        {!isOpen && (
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-primary/20 -z-10"
          />
        )}
        
        {isSpeaking && !isOpen && (
          <motion.div
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute -top-1 -right-1 h-5 w-5 bg-accent rounded-full border-2 border-white flex items-center justify-center"
          >
             <Volume2 className="w-3 h-3 text-white" />
          </motion.div>
        )}
      </motion.button>
    </div>
  );
};
