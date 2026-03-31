
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  ChevronLeft, 
  FlaskConical, 
  Leaf, 
  ClipboardList, 
  CheckCircle2, 
  AlertCircle,
  Sprout,
  Loader2,
  Sparkles,
  Volume2,
  Square,
  Languages
} from "lucide-react";
import { motion } from "framer-motion";
import { generateFertilizerPlan, FertilizerPlanOutput } from "@/ai/flows/generate-fertilizer-plan";

function DetailContent() {
  const { cropId } = useParams();
  const { language } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<FertilizerPlanOutput | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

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

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const result = await generateFertilizerPlan({ crop: cropId as string, season: 'Current', soilType: 'Loamy' });
        setPlan(result);
        const speechText = `Fertilizer guide for ${result.cropName}. The recommended fertilizer is ${result.english.recommendedFertilizer}.`;
        handleSpeak(speechText);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [cropId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <Loader2 className="w-20 h-20 animate-spin text-primary opacity-20" />
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-primary animate-pulse" />
        </div>
        <p className="font-black text-slate-400 uppercase tracking-[0.2em] text-[10px]">Generating Expert Fertilizer Guide...</p>
      </div>
    );
  }

  if (!plan) return null;

  return (
    <div className="min-h-screen bg-transparent pb-12 transition-colors">
      <main className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push("/fertilizer")} className="rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-800">
              <ChevronLeft className="dark:text-white" />
            </Button>
            <h1 className="font-black text-xl dark:text-white uppercase tracking-widest">{plan.cropName} Fertilizer Guide</h1>
          </div>
          
          <div className="flex gap-2">
            {isSpeaking && (
              <>
                <Button variant="destructive" size="sm" className="rounded-full font-black text-[10px] h-10 px-4 gap-2 shadow-lg" onClick={handleStopSpeech}>
                  <Square className="w-4 h-4" /> STOP AI
                </Button>
                <Button variant="outline" size="sm" className="rounded-full font-black text-[10px] h-10 px-4 gap-2 border-primary/20 text-primary bg-white dark:bg-slate-800 shadow-md" onClick={() => handleSpeak(plan.hindi.easyExplanation, 'hi')}>
                  <Languages className="w-4 h-4" /> HINDI EXPLAIN
                </Button>
              </>
            )}
            <Button variant="ghost" size="sm" className="rounded-full bg-primary/10 text-primary font-black text-[10px] h-10 px-4 gap-2" onClick={() => handleSpeak(plan.english.easyExplanation)}>
              <Volume2 className="w-4 h-4" /> Listen
            </Button>
          </div>
        </div>

        <Card className="rounded-[3.5rem] bg-white dark:bg-slate-900 border-none shadow-2xl p-10 lg:p-16 space-y-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-12 opacity-5">
            <Sprout className="w-64 h-64 text-primary" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="bg-primary/10 text-primary text-[10px] font-black uppercase px-4 py-1.5 rounded-full border border-primary/10">Certified AI Analysis</span>
              </div>
              <h2 className="text-5xl font-black text-slate-800 dark:text-white tracking-tight">{plan.english.recommendedFertilizer}</h2>
              <p className="text-2xl font-bold text-primary">{plan.npkRatio}</p>
            </div>

            <div className="p-8 bg-primary text-white rounded-[2.5rem] shadow-xl shadow-primary/20 max-w-sm">
              <h4 className="text-[10px] font-black uppercase tracking-widest mb-3 opacity-70">Easy Explanation / आसान स्पष्टीकरण</h4>
              <p className="text-lg font-bold italic leading-relaxed">"{plan.english.easyExplanation}"</p>
              <p className="text-sm font-medium mt-4 opacity-90 leading-relaxed italic">"{plan.hindi.easyExplanation}"</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 relative z-10">
            <div className="lg:col-span-5 space-y-12">
              <section className="space-y-8">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-primary" /> Nutrient Breakdown / पोषक तत्व
                </h4>
                <div className="space-y-8">
                  {plan.english.nutrients.map((n, i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex justify-between items-end">
                        <div className="space-y-1">
                          <p className="font-black text-slate-800 dark:text-white text-base">
                            {n.name === 'Nitrogen' ? '🌿 Nitrogen / नाइट्रोजन' : n.name === 'Phosphorus' ? '🌸 Phosphorus / फास्फोरस' : '🛡️ Potassium / पोटेशियम'}
                          </p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{n.role}</p>
                        </div>
                        <span className="font-black text-primary text-2xl">{n.percentage}%</span>
                      </div>
                      <div className="h-5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 p-1">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${n.percentage}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className={`h-full rounded-full ${n.name === 'Nitrogen' ? 'bg-green-500' : n.name === 'Phosphorus' ? 'bg-blue-500' : 'bg-yellow-500'}`} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-10 bg-slate-900 text-white rounded-[3rem] shadow-xl space-y-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Leaf className="w-4 h-4" /> Organic Alternatives / जैविक विकल्प
                </h4>
                <div className="space-y-4">
                  {plan.english.organicAlternatives.map((alt, i) => (
                    <div key={i} className="flex gap-4 items-start">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                      <div>
                        <p className="font-bold text-sm">{alt}</p>
                        <p className="text-[10px] font-medium text-slate-400 mt-1 italic">{plan.hindi.organicAlternatives[i]}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-7 space-y-12">
              <section className="space-y-6">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-blue-500" /> How to Apply / कैसे इस्तेमाल करें
                </h4>
                <div className="grid grid-cols-1 gap-4">
                  {plan.english.howToApply.map((step, i) => (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      key={i} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 flex gap-6 items-center"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-700 flex items-center justify-center font-black text-primary shadow-sm shrink-0">
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-bold text-slate-700 dark:text-slate-200 text-base">{step}</p>
                        <p className="text-xs font-black text-primary mt-1">{plan.hindi.howToApply[i]}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              <section className="space-y-6">
                <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" /> Benefits / मुख्य लाभ
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {plan.english.benefits.map((benefit, i) => (
                    <div key={i} className="p-5 bg-green-50 dark:bg-green-950/20 rounded-2xl border border-green-100 dark:border-green-900/30">
                      <p className="text-sm font-bold text-green-800 dark:text-green-200">{benefit}</p>
                      <p className="text-[10px] font-black text-green-600 dark:text-green-500 mt-1">{plan.hindi.benefits[i]}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-8 bg-red-50 dark:bg-red-950/20 rounded-[2.5rem] border-2 border-dashed border-red-200 dark:border-red-900/30 space-y-4">
                <h4 className="text-xs font-black text-red-600 uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" /> Safety Warnings / सुरक्षा चेतावनी
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {plan.english.warnings.map((w, i) => (
                    <div key={i}>
                      <p className="text-xs font-bold text-red-800 dark:text-red-200 leading-relaxed">• {w}</p>
                      <p className="text-[10px] font-black text-red-600 dark:text-red-500 mt-1 pl-3">{plan.hindi.warnings[i]}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Button variant="outline" className="flex-1 h-20 rounded-[2.5rem] border-4 border-slate-100 dark:border-slate-800 text-xl font-black dark:text-white" onClick={() => window.print()}>
            Download Report
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function FertilizerDetailPage() {
  return (
    <LanguageProvider>
      <DetailContent />
    </LanguageProvider>
  );
}
