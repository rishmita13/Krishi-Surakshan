"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, CheckCircle2, AlertTriangle, Loader2, Sparkles } from "lucide-react";
import Image from "next/image";
import { VoiceGuide } from "@/components/VoiceGuide";
import { motion, AnimatePresence } from "framer-motion";
import { diagnoseCrop } from "@/ai/flows/diagnose-crop-flow";
import { useFirestore, useUser } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

async function compressImage(dataUrl: string, maxWidth = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Failed to get canvas context'));
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = (err) => reject(err);
  });
}

function ScanContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawResult = reader.result as string;
        try {
          const compressed = await compressImage(rawResult);
          setImage(compressed);
        } catch (err) {
          setImage(rawResult);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    
    try {
      const result = await diagnoseCrop({ photoDataUri: image });
      
      if (!result.isPlant) {
        setIsAnalyzing(false);
        toast({
          variant: "destructive",
          title: "Invalid Image",
          description: result.verificationMessage || "Please upload a valid plant or crop image for analysis."
        });
        return;
      }

      if (db) {
        const reportData = {
          userId: user?.uid || "anonymous",
          imageUrl: image,
          crop: result.identification.commonName,
          scientificName: result.identification.scientificName,
          cropType: result.cropType,
          problem: result.disease,
          severity: result.severity,
          healthScore: result.healthScore,
          confidence: result.confidence,
          possibleCauses: result.possibleCauses,
          treatment: result.treatment,
          preventionTips: result.preventionTips,
          date: new Date().toISOString(),
          location: "Punjab, India",
          createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, "diseaseReports"), reportData);
        router.push(`/results/${docRef.id}`);
      } else {
        router.push("/results/sample-report");
      }
    } catch (err: any) {
      console.error("Diagnosis error:", err);
      toast({
        variant: "destructive",
        title: "Technical AI Error",
        description: err.message || String(err)
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center">
      <div className="relative w-full aspect-[3/4] max-h-[75vh] overflow-hidden flex items-center justify-center bg-black rounded-b-[3rem] shadow-2xl border-b-4 border-primary/30">
        <AnimatePresence mode="wait">
          {image ? (
            <motion.div key="captured" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full h-full">
              <Image src={image} alt="Captured Crop" fill className="object-cover" />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-white z-50">
                  <div className="relative">
                    <Loader2 className="w-20 h-20 animate-spin text-primary opacity-30" />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <div className="text-center px-6">
                    <p className="text-xl font-black tracking-widest uppercase">{t.analyzing}</p>
                    <p className="text-[10px] font-bold text-white/60 mt-1 uppercase tracking-[0.2em]">Generating AI Doctor Report</p>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-6 text-white/40 p-12 text-center">
              <div className="w-32 h-32 border-4 border-dashed border-white/20 rounded-full flex items-center justify-center">
                <Camera className="w-12 h-12" />
              </div>
              <div>
                <p className="text-xl font-bold text-white/80">{t.voiceGuide}</p>
                <p className="text-sm">Get an instant Agricultural Doctor Report</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute top-8 left-6 right-6 flex justify-between items-start pointer-events-none z-10">
          <Button variant="ghost" size="icon" className="bg-black/50 text-white rounded-full pointer-events-auto backdrop-blur-md" onClick={() => router.back()}>
            <X className="w-6 h-6" />
          </Button>
          <div className="pointer-events-auto">
            <VoiceGuide />
          </div>
        </div>
      </div>

      <div className="flex-1 w-full bg-white dark:bg-slate-900 rounded-t-[4rem] -mt-14 relative z-10 px-8 py-12 flex flex-col items-center gap-8 shadow-[0_-20px_50px_-15px_rgba(0,0,0,0.3)] transition-colors">
        {!image ? (
          <div className="flex flex-col w-full gap-5">
            <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCapture} />
            <Button size="lg" className="h-24 rounded-[2.5rem] text-2xl font-black big-button-shadow bg-primary flex gap-4 transition-transform active:scale-95" onClick={() => fileInputRef.current?.click()}>
              <Camera className="w-10 h-10" /> {t.takePhoto}
            </Button>
            <Button variant="outline" size="lg" className="h-20 rounded-[2.5rem] border-4 border-slate-100 dark:border-slate-800 font-black text-slate-600 dark:text-slate-400 flex gap-4" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-8 h-8" /> {t.uploadImage}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col w-full gap-5">
            <Button size="lg" className="h-24 rounded-[2.5rem] text-2xl font-black big-button-shadow bg-primary flex gap-4 disabled:opacity-50 disabled:grayscale transition-transform active:scale-95" onClick={startAnalysis} disabled={isAnalyzing}>
              {isAnalyzing ? <Loader2 className="w-10 h-10 animate-spin" /> : <CheckCircle2 className="w-10 h-10" />}
              Generate Medical Report
            </Button>
            <Button variant="ghost" size="lg" className="h-20 rounded-[2.5rem] text-muted-foreground font-black text-lg dark:text-slate-400" onClick={() => setImage(null)} disabled={isAnalyzing}>
              Retake Photo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ScanPage() {
  return (
    <LanguageProvider>
      <ScanContent />
    </LanguageProvider>
  );
}
