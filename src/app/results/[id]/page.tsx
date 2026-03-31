
"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  Share2, 
  Info, 
  History,
  AlertTriangle,
  Loader2,
  Sprout,
  CheckCircle,
  Dna,
  Stethoscope,
  Activity,
  ShieldCheck,
  FlaskConical,
  Leaf,
  Volume2,
  Square,
  Languages
} from "lucide-react";
import Image from "next/image";
import { useDoc, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { motion } from "framer-motion";

function ResultContent() {
  const router = useRouter();
  const params = useParams();
  const db = useFirestore();
  const reportId = params.id as string;
  const { language } = useLanguage();

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  const docRef = useMemo(() => {
    if (!db || !reportId) return null;
    return doc(db, "diseaseReports", reportId);
  }, [db, reportId]);

  const { data: report, loading: reportLoading } = useDoc(docRef);

  const displayData = useMemo(() => {
    if (report) return report;
    if (reportId === 'sample-report') return {
      crop: "Tomato",
      scientificName: "Solanum lycopersicum",
      cropType: "Vegetable",
      problem: "Early Blight",
      severity: "Medium",
      healthScore: 45,
      confidence: "92%",
      imageUrl: "https://picsum.photos/seed/tomato/600/400",
      treatment: {
        organic: ["Apply Neem oil spray every week", "Prune affected leaves immediately"],
        chemical: ["Apply Copper-based Fungicide as per label instructions"],
      },
      possibleCauses: ["Excessive leaf moisture", "Fungal spores (Alternaria solani)"],
      preventionTips: ["Ensure proper spacing for air flow", "Water at the base of the plant only"]
    };
    return null;
  }, [report, reportId]);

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

  useEffect(() => {
    if (displayData && !reportLoading) {
      const text = `Diagnostic result for your ${displayData.crop}. Detected condition is ${displayData.problem} with ${displayData.severity} severity.`;
      handleSpeak(text);
    }
  }, [displayData, reportLoading]);

  if (reportLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-transparent">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="font-bold text-slate-600 dark:text-slate-400 tracking-widest uppercase text-xs">Generating AI Medical Report...</p>
      </div>
    );
  }

  if (!displayData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-transparent text-center gap-6">
        <div className="p-8 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full">
          <Info className="w-16 h-16" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">Report Not Found</h1>
          <p className="text-muted-foreground mt-2">This diagnostic record might have been removed.</p>
        </div>
        <Button onClick={() => router.push("/history")} className="rounded-full px-12 font-bold h-14">
          Back to Records
        </Button>
      </div>
    );
  }

  const severityColor = {
    High: "bg-red-500",
    Medium: "bg-orange-500",
    Low: "bg-blue-500",
    None: "bg-green-500"
  }[displayData.severity as 'High' | 'Medium' | 'Low' | 'None'] || "bg-primary";

  return (
    <div className="min-h-screen bg-transparent pb-12 transition-colors">
      <main className="max-w-4xl mx-auto flex flex-col gap-8">
        {/* Header Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push("/history")} className="rounded-full bg-white dark:bg-slate-800 shadow-sm">
              <ChevronLeft className="dark:text-white" />
            </Button>
            <h1 className="font-black text-xl dark:text-white flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" />
              AI Medical Report
            </h1>
          </div>
          <div className="flex gap-2">
            {isSpeaking && (
              <Button variant="destructive" className="rounded-full h-10 px-4 font-black text-xs gap-2" onClick={handleStopSpeech}>
                <Square className="w-4 h-4" /> STOP
              </Button>
            )}
            <Button variant="ghost" size="icon" className="rounded-full bg-white dark:bg-slate-800 shadow-sm" onClick={() => window.print()}>
              <Share2 className="w-5 h-5 dark:text-white" />
            </Button>
          </div>
        </div>

        {/* Main Report Document Card */}
        <Card className="rounded-[3.5rem] overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-900 print:shadow-none">
          {/* Diagnostic Header */}
          <div className="bg-slate-900 text-white p-10 lg:p-14 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
             <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className="bg-primary/20 text-primary border-none text-[9px] font-black tracking-[0.2em] uppercase px-3 py-1">
                      Official AI Diagnosis
                    </Badge>
                    {isSpeaking && (
                      <Button variant="outline" className="h-6 text-[8px] font-black rounded-full border-primary/30 text-primary bg-primary/5 px-2 gap-1" onClick={() => handleSpeak(`रिपोर्ट का हिंदी अनुवाद: आपकी ${displayData.crop} में ${displayData.problem} पाया गया है।`, 'hi')}>
                        <Languages className="w-2.5 h-2.5" /> HINDI
                      </Button>
                    )}
                  </div>
                  <h2 className="text-4xl md:text-5xl font-black tracking-tight">{displayData.problem}</h2>
                  <div className="flex items-center gap-4 mt-4 text-slate-400 font-bold text-sm">
                    <span className="flex items-center gap-2"><Sprout className="w-4 h-4" /> {displayData.crop}</span>
                    <span className="flex items-center gap-2"><Dna className="w-4 h-4" /> {displayData.scientificName}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                   <div className="text-center bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 min-w-[120px]">
                      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Health Score</p>
                      <p className="text-3xl font-black text-primary">{displayData.healthScore}<span className="text-xs text-slate-500">/100</span></p>
                   </div>
                   <div className="text-center bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 min-w-[120px]">
                      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Confidence</p>
                      <p className="text-3xl font-black text-accent">{displayData.confidence}</p>
                   </div>
                </div>
             </div>
          </div>

          <div className="p-8 lg:p-14 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
              {/* Left Column: Image & Analysis */}
              <div className="md:col-span-5 space-y-8">
                <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-xl border-4 border-slate-50 dark:border-slate-800">
                  <Image src={displayData.imageUrl} alt="Diagnosis Sample" fill className="object-cover" />
                  <div className={`absolute bottom-6 left-6 right-6 ${severityColor} text-white p-4 rounded-2xl flex items-center justify-between shadow-lg`}>
                    <span className="text-[10px] font-black uppercase tracking-widest">Severity Level</span>
                    <span className="font-black text-sm">{displayData.severity}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-black text-sm uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Clinical Observations
                  </h4>
                  <div className="space-y-3">
                    {displayData.possibleCauses?.map((cause: string, i: number) => (
                      <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 flex gap-3 border border-slate-100 dark:border-slate-800">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1.5 shrink-0" />
                        {cause}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Prescriptions */}
              <div className="md:col-span-7 space-y-10">
                {/* Organic Prescription */}
                <section className="space-y-4">
                  <h4 className="font-black text-sm uppercase tracking-widest text-green-600 dark:text-green-500 flex items-center gap-2">
                    <Leaf className="w-4 h-4" /> Organic Prescription
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {displayData.treatment?.organic?.map((step: string, i: number) => (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        key={i} className="p-5 bg-green-50 dark:bg-green-900/10 border-2 border-green-100 dark:border-green-900/30 rounded-3xl flex gap-4"
                      >
                        <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{step}</p>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* Chemical Prescription */}
                <section className="space-y-4">
                  <h4 className="font-black text-sm uppercase tracking-widest text-blue-600 flex items-center gap-2">
                    <FlaskConical className="w-4 h-4" /> Chemical Prescription
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {displayData.treatment?.chemical?.map((step: string, i: number) => (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        key={i} className="p-5 bg-blue-50 dark:bg-blue-900/10 border-2 border-blue-100 dark:border-blue-900/30 rounded-3xl flex gap-4"
                      >
                        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{step}</p>
                      </motion.div>
                    ))}
                  </div>
                </section>

                {/* Prevention Tips */}
                <section className="space-y-4">
                  <h4 className="font-black text-sm uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> Long-term Prevention
                  </h4>
                  <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] relative overflow-hidden group">
                     <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <CheckCircle className="w-24 h-24" />
                     </div>
                     <ul className="space-y-4 relative z-10">
                        {displayData.preventionTips?.map((tip: string, i: number) => (
                          <li key={i} className="flex gap-3 text-xs font-bold leading-relaxed text-slate-300">
                             <div className="w-1 h-1 bg-primary rounded-full mt-2 shrink-0" />
                             {tip}
                          </li>
                        ))}
                     </ul>
                  </div>
                </section>
              </div>
            </div>
          </div>
          
          {/* Footer Signature */}
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white shadow-lg">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-black dark:text-white">Dr. Agro AI Expert</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Certified Plant Pathologist</p>
                </div>
             </div>
             <div className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-[0.3em]">
                Report ID: {reportId.substring(0, 8)}
             </div>
          </div>
        </Card>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button variant="outline" className="flex-1 h-20 rounded-[2rem] border-4 border-slate-100 dark:border-slate-800 text-xl font-black dark:text-white" onClick={() => router.push("/history")}>
            <History className="mr-3" /> All Records
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function ResultPage() {
  return (
    <LanguageProvider>
      <ResultContent />
    </LanguageProvider>
  );
}
