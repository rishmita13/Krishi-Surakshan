"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Camera, 
  Upload, 
  Bug, 
  ShieldCheck, 
  Loader2, 
  Sparkles, 
  CheckCircle2,
  Info,
  Leaf,
  Phone,
  ArrowRight,
  Languages,
  AlertTriangle,
  Beaker,
  Dna,
  Volume2,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Clock,
  MapPin,
  Store,
  UserCheck,
  Square
} from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { detectPest, PestDetectionOutput } from "@/ai/flows/pest-detection-flow";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { toast } from "@/hooks/use-toast";

function PestDetectionContent() {
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PestDetectionOutput | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  const handleStopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleSpeak = (text: string, forceLang?: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = (forceLang || language) === 'hi' ? 'hi-IN' : 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const output = await detectPest({ photoDataUri: image });
      setResult(output);
      
      const speechText = language === 'hi' 
        ? `सावधान! आपकी फसल में ${output.pestName} पाए गए हैं। सबसे अच्छा उपाय ${output.actions.best} है।`
        : `Alert! ${output.pestName} detected. The best action is ${output.actions.best}.`;
      
      handleSpeak(speechText);

      if (db) {
        const reportData = {
          userId: user?.uid || "anonymous",
          ...output,
          imageUrl: image,
          location: "Punjab, India",
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        };

        addDoc(collection(db, "pestReports"), reportData).catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: "pestReports",
            operation: "create",
            requestResourceData: reportData
          });
          errorEmitter.emit("permission-error", permissionError);
        });
      }
    } catch (err: any) {
      console.error("Pest detection error:", err);
      toast({ 
        variant: "destructive", 
        title: "Technical AI Error", 
        description: err.message || String(err)
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleManualSpeech = () => {
    if (!result) return;
    const text = `${result.pestName}. ${t.whatToDoNow}: 1. ${result.actions.best}. 2. ${result.actions.second}. 3. ${result.actions.emergency}`;
    handleSpeak(text);
  };

  return (
    <div className="min-h-screen bg-transparent pb-32 transition-colors">
      <main className="max-w-4xl mx-auto space-y-6">
        
        {/* TOP: ALERT SYSTEM */}
        <AnimatePresence>
          {result?.damageLevel === 'High' && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: "auto", opacity: 1 }}
              className="bg-red-600 text-white px-6 py-3 rounded-2xl flex items-center justify-between shadow-lg shadow-red-500/20"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-black uppercase tracking-tight">{t.highSeverityAlert}</p>
              </div>
              {isSpeaking && (
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" className="h-8 text-[10px] font-black bg-white/20 hover:bg-white/30 text-white rounded-lg gap-1" onClick={handleStopSpeech}>
                    <Square className="w-3.5 h-3.5" /> STOP
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 text-[10px] font-black bg-white/20 hover:bg-white/30 text-white rounded-lg gap-1" onClick={() => handleSpeak(result.pestName + ". " + result.actions.best, 'hi')}>
                    <Languages className="w-3.5 h-3.5" /> HINDI
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO SECTION: IMAGE CLARITY */}
        <Card className="relative aspect-[4/3] sm:aspect-video overflow-hidden rounded-[3rem] border-none shadow-2xl bg-slate-900 group">
          <AnimatePresence mode="wait">
            {image ? (
              <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative w-full h-full">
                <Image src={image} alt="Pest preview" fill className="object-cover" />
                {result && result.boundingBoxes?.map((box: any, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                    className="absolute border-4 border-primary rounded-2xl shadow-[0_0_20px_rgba(22,163,74,0.5)]"
                    style={{ top: `${box.ymin}%`, left: `${box.xmin}%`, width: `${box.xmax - box.xmin}%`, height: `${box.ymax - box.ymin}%` }}
                  >
                    <span className="absolute -top-10 left-0 bg-primary text-white text-[10px] font-black px-3 py-1 rounded-xl uppercase whitespace-nowrap shadow-lg">{box.label}</span>
                  </motion.div>
                ))}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center gap-4 text-white z-20">
                    <Loader2 className="w-16 h-16 animate-spin text-primary" />
                    <div className="text-center">
                      <p className="font-black tracking-[0.2em] uppercase text-sm">Precision AI Analysis</p>
                      <p className="text-[10px] font-bold text-white/60 mt-1 uppercase">Identifying pest species...</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-white/40 gap-6 p-12 text-center">
                <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border-4 border-dashed border-white/20">
                  <Bug className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white/80 uppercase tracking-tight">Precision Bug Scanner</h3>
                  <p className="text-sm max-w-xs mx-auto mt-2 font-bold leading-relaxed">Position the insect clearly in the frame. We identify thousands of species instantly.</p>
                </div>
              </div>
            )}
          </AnimatePresence>

          {/* Floating Controls */}
          <div className="absolute top-6 right-6 flex gap-3 z-30">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 font-black text-[10px] px-4"
            >
              <Languages className="w-4 h-4 mr-2" /> {language === 'en' ? 'हिन्दी' : 'EN'}
            </Button>
            {result && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleManualSpeech}
                className="rounded-full bg-primary/20 backdrop-blur-md text-white border border-primary/20 font-black text-[10px] px-4"
              >
                <Volume2 className="w-4 h-4 mr-2" /> {t.listenInstructions}
              </Button>
            )}
          </div>
        </Card>

        {/* PRIMARY ACTION PANEL (MOST IMPORTANT) */}
        {result && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            className="px-4 space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
                  {result.pestName}
                </h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase shadow-sm ${
                    result.damageLevel === 'High' ? 'bg-red-500 text-white' : 
                    result.damageLevel === 'Moderate' ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'
                  }`}>
                    {result.damageLevel} Severity
                  </span>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Dna className="w-3 h-3" /> {result.scientificName}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="rounded-2xl bg-white dark:bg-slate-800 shadow-sm" onClick={() => { setResult(null); setImage(null); handleStopSpeech(); }}>
                <Camera className="w-6 h-6" />
              </Button>
            </div>

            <Card className="p-8 rounded-[3rem] border-4 border-primary/10 bg-white dark:bg-slate-900 shadow-xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-48 h-48 text-primary" />
              </div>
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">{t.whatToDoNow}</h2>
                  </div>
                  {isSpeaking && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="destructive" className="h-9 font-black rounded-xl gap-2 px-4 shadow-md" onClick={handleStopSpeech}>
                        <Square className="w-4 h-4" /> Stop
                      </Button>
                      <Button size="sm" variant="outline" className="h-9 font-black rounded-xl gap-2 px-4 border-primary/20 text-primary bg-white dark:bg-slate-800 shadow-sm" onClick={() => handleSpeak(result.actions.best + ". " + result.actions.second, 'hi')}>
                        <Languages className="w-4 h-4" /> Explain in Hindi
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="flex gap-5 items-start p-6 bg-green-50 dark:bg-green-950/20 rounded-[2.5rem] border-2 border-green-100 dark:border-green-900/30">
                    <div className="w-10 h-10 rounded-2xl bg-green-500 text-white flex items-center justify-center font-black shadow-lg shrink-0">1</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Leaf className="w-4 h-4 text-green-600" />
                        <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">{t.bestOption}</span>
                      </div>
                      <p className="text-xl font-black text-slate-800 dark:text-white leading-tight">{result.actions.best}</p>
                    </div>
                  </div>

                  <div className="flex gap-5 items-start p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border-2 border-slate-100 dark:border-slate-800">
                    <div className="w-10 h-10 rounded-2xl bg-slate-400 text-white flex items-center justify-center font-black shadow-lg shrink-0">2</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Bug className="w-4 h-4 text-slate-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.secondOption}</span>
                      </div>
                      <p className="text-lg font-bold text-slate-700 dark:text-slate-300 leading-tight">{result.actions.second}</p>
                    </div>
                  </div>

                  <div className="flex gap-5 items-start p-6 bg-red-50 dark:bg-red-950/20 rounded-[2.5rem] border-2 border-red-100 dark:border-red-900/30">
                    <div className="w-10 h-10 rounded-2xl bg-red-500 text-white flex items-center justify-center font-black shadow-lg shrink-0">3</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Beaker className="w-4 h-4 text-red-600" />
                        <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{t.lastOption}</span>
                      </div>
                      <p className="text-base font-bold text-red-800 dark:text-red-300 leading-tight">{result.actions.emergency}</p>
                      <p className="text-[9px] text-red-400 mt-2 font-black">Use only if infestation is severe ({'>'}50%).</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1 h-16 rounded-2xl bg-primary text-lg font-black shadow-xl shadow-primary/20">
                    <Volume2 className="w-5 h-5 mr-3" /> {t.viewSprayGuide}
                  </Button>
                  <Button variant="outline" className="h-16 w-16 rounded-2xl border-2 flex items-center justify-center">
                    <Share2 className="w-6 h-6 text-slate-400" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* SMART TABS: REPLACE SCROLLING */}
            <Tabs defaultValue="action" className="w-full">
              <TabsList className="grid grid-cols-4 h-16 bg-slate-100 dark:bg-slate-800 rounded-[2rem] p-1.5 gap-1 mb-8">
                <TabsTrigger value="action" className="rounded-3xl font-black text-[10px] uppercase data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary shadow-sm">{t.treatment}</TabsTrigger>
                <TabsTrigger value="details" className="rounded-3xl font-black text-[10px] uppercase data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary shadow-sm">Details</TabsTrigger>
                <TabsTrigger value="prevention" className="rounded-3xl font-black text-[10px] uppercase data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary shadow-sm">{t.prevention}</TabsTrigger>
                <TabsTrigger value="help" className="rounded-3xl font-black text-[10px] uppercase data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary shadow-sm">{t.nearbyHelp}</TabsTrigger>
              </TabsList>

              <TabsContent value="action" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-20 rounded-3xl border-2 font-black text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="w-5 h-5 mr-2 text-green-500" /> {t.markDone}
                  </Button>
                  <Button variant="outline" className="h-20 rounded-3xl border-2 font-black text-slate-600 dark:text-slate-300">
                    <Clock className="w-5 h-5 mr-2 text-blue-500" /> {t.remindMe}
                  </Button>
                </div>
                
                <Accordion type="single" collapsible className="space-y-3">
                  <AccordionItem value="organic" className="border-none bg-slate-50 dark:bg-slate-800 rounded-[2rem] px-8">
                    <AccordionTrigger className="font-black text-sm uppercase hover:no-underline py-6">Organic Solutions</AccordionTrigger>
                    <AccordionContent className="pb-8 space-y-3">
                      {result.treatment.organic.map((t, i) => (
                        <div key={i} className="flex gap-3 items-center p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
                          <Leaf className="w-4 h-4 text-green-500" />
                          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{t}</p>
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="chemical" className="border-none bg-slate-50 dark:bg-slate-800 rounded-[2rem] px-8">
                    <AccordionTrigger className="font-black text-sm uppercase hover:no-underline py-6">Chemical Care</AccordionTrigger>
                    <AccordionContent className="pb-8 space-y-3">
                      {result.treatment.chemical.map((t, i) => (
                        <div key={i} className="flex gap-3 items-center p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
                          <Beaker className="w-4 h-4 text-blue-500" />
                          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{t}</p>
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </TabsContent>

              <TabsContent value="details" className="space-y-4">
                <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[3rem] border border-slate-100 dark:border-slate-800">
                  <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Bug className="w-4 h-4" /> {t.aboutPest}
                  </h4>
                  <p className="text-base font-bold text-slate-600 dark:text-slate-300 leading-relaxed italic">
                    "{result.description}"
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-3 h-3" /> {t.symptoms}
                    </h5>
                    <ul className="space-y-2">
                      <li className="text-xs font-bold text-slate-600 dark:text-slate-400 flex gap-2">
                        <div className="w-1 h-1 rounded-full bg-slate-300 mt-1.5 shrink-0" /> Visible larvae on underside of leaves
                      </li>
                      <li className="text-xs font-bold text-slate-600 dark:text-slate-400 flex gap-2">
                        <div className="w-1 h-1 rounded-full bg-slate-300 mt-1.5 shrink-0" /> Skeletonized leaf structure
                      </li>
                    </ul>
                  </div>
                  <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <ArrowRight className="w-3 h-3" /> {t.spreadPattern}
                    </h5>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Affected area currently estimated at {result.affectedArea}. Spreads via adult flight and egg laying.</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="prevention" className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  {result.prevention.map((tip, idx) => (
                    <motion.div 
                      key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}
                      className="flex gap-5 p-6 bg-slate-900 dark:bg-black rounded-[2.5rem] group hover:scale-[1.02] transition-all"
                    >
                      <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0 shadow-inner">
                        <ShieldCheck className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-200 leading-tight">{tip}</p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Seasonal Advice</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="help" className="space-y-4">
                <div className="space-y-4">
                  <div className="p-6 bg-white dark:bg-slate-900 border-2 border-primary/10 rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-primary/5 text-primary rounded-2xl group-hover:scale-110 transition-transform">
                        <Store className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 dark:text-white">{t.nearbyStores}</h4>
                        <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" /> 3 Stores found within 5km
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300" />
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 border-2 border-blue-500/10 rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-blue-50 text-blue-500 rounded-2xl group-hover:scale-110 transition-transform">
                        <Phone className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 dark:text-white">{t.helplines}</h4>
                        <p className="text-[10px] font-bold text-slate-400">Available 24/7 for farmers</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300" />
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 border-2 border-orange-500/10 rounded-[2.5rem] flex items-center justify-between group cursor-pointer hover:border-orange-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-orange-50 text-orange-500 rounded-2xl group-hover:scale-110 transition-transform">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 dark:text-white">{t.expertContact}</h4>
                        <p className="text-[10px] font-bold text-slate-400">Video call with a Plant Doctor</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Feedback & Analytics */}
            <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center gap-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.isHelpful}</p>
              <div className="flex gap-4">
                <Button variant="ghost" className="rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-green-50 dark:hover:bg-green-900/20 text-slate-400 hover:text-green-600 transition-all">
                  <ThumbsUp className="w-5 h-5 mr-2" /> Yes
                </Button>
                <Button variant="ghost" className="rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 transition-all">
                  <ThumbsDown className="w-5 h-5 mr-2" /> No
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* INITIAL STATE: CAMERA & UPLOAD */}
        {!result && (
          <div className="flex flex-col gap-6 px-4">
            {!image ? (
              <div className="space-y-4">
                <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCapture} />
                <Button size="lg" className="h-24 w-full rounded-[3rem] text-2xl font-black big-button-shadow bg-primary flex gap-4 hover:scale-[1.02] transition-transform active:scale-95" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="w-10 h-10" /> Take Pest Photo
                </Button>
                <Button variant="outline" size="lg" className="h-20 w-full rounded-[3rem] border-4 border-slate-100 dark:border-slate-800 font-black text-slate-600 dark:text-slate-400 flex gap-4" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-10 h-10" /> Upload Image
                </Button>
              </div>
            ) : !isAnalyzing && (
              <Button onClick={startAnalysis} className="h-24 w-full rounded-[3rem] text-2xl font-black big-button-shadow bg-primary shadow-2xl hover:scale-[1.02] transition-transform active:scale-95">
                <CheckCircle2 className="w-10 h-10 mr-4" /> Identify Insect
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function PestDetectionPage() {
  return (
    <LanguageProvider>
      <PestDetectionContent />
    </LanguageProvider>
  );
}
