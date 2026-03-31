
"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Landmark, 
  Info, 
  Brain,
  Loader2,
  Volume2,
  ExternalLink,
  Sun,
  ShieldCheck,
  Wallet,
  Search,
  Square,
  Languages
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { explainScheme, ExplainSchemeOutput } from "@/ai/flows/explain-scheme";

const REAL_GOVT_SCHEMES = [
  {
    id: "pm-kisan",
    name: "PM Kisan Samman Nidhi",
    description: "Direct income support of ₹6,000 per year to all landholding farmer families in three equal installments.",
    benefits: "Financial stability and immediate liquidity for agricultural inputs.",
    eligibility: "All small and marginal landholding farmer families.",
    applyLink: "https://pmkisan.gov.in/",
    region: "National",
    category: "Direct Benefit",
    icon: Wallet
  },
  {
    id: "fasal-bima",
    name: "PM Fasal Bima Yojana (PMFBY)",
    description: "Comprehensive crop insurance against non-preventable natural risks from pre-sowing to post-harvest stage.",
    benefits: "Shields farmers from financial loss due to pests, diseases, or natural disasters.",
    eligibility: "Compulsory for loanee farmers; optional for non-loanee farmers.",
    applyLink: "https://pmfby.gov.in/",
    region: "National",
    category: "Insurance",
    icon: ShieldCheck
  },
  {
    id: "soil-health",
    name: "Soil Health Card Scheme",
    description: "Provides information on soil nutrient status and recommendations for fertilizer dosage.",
    benefits: "Optimizes fertilizer use, improves soil fertility, and increases crop yield.",
    eligibility: "Available to all farmers through the Department of Agriculture.",
    applyLink: "https://soilhealth.dac.gov.in/",
    region: "National",
    category: "Subsidy",
    icon: Info
  },
  {
    id: "pm-kusum",
    name: "PM-KUSUM Yojana",
    description: "De-dieselisation of farm sector by providing subsidies for solar pumps and solarization of grid-connected pumps.",
    benefits: "Reduces irrigation costs and provides extra income by selling surplus solar power.",
    eligibility: "Individual farmers, groups of farmers, Cooperatives, Panchayats.",
    applyLink: "https://pmkusum.mnre.gov.in/",
    region: "National",
    category: "Subsidy",
    icon: Sun
  }
];

function SchemesContent() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isAiLoading, setIsAiLoading] = useState<string | null>(null);
  const [aiExplanation, setAiExplanation] = useState<{ id: string; data: ExplainSchemeOutput } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  const filteredSchemes = useMemo(() => {
    return REAL_GOVT_SCHEMES.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.description.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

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

  const handleExplainAI = async (scheme: typeof REAL_GOVT_SCHEMES[0]) => {
    setIsAiLoading(scheme.id);
    try {
      const result = await explainScheme({
        schemeName: scheme.name,
        language: language as any
      });
      setAiExplanation({ id: scheme.id, data: result });
      handleSpeak(result.explanation);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-transparent pb-24 lg:pb-8 transition-colors">
      <main className="w-full space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 lg:p-12 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">Government Programs</h1>
            <p className="text-sm font-bold text-slate-400 dark:text-slate-500 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-primary" />
              Real Indian Agricultural Support Systems
            </p>
          </div>
          
          <div className="flex-1 max-w-xl relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search schemes (e.g. PM Kisan)..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-16 pl-14 pr-10 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-slate-700 transition-all font-bold text-lg shadow-inner placeholder:text-slate-300 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {filteredSchemes.map((scheme) => {
            const SchemeIcon = scheme.icon;
            const isTarget = aiExplanation?.id === scheme.id;
            return (
              <motion.div key={scheme.id} whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card className="rounded-[3rem] border-none shadow-xl overflow-hidden bg-white dark:bg-slate-900 h-full flex flex-col group">
                  <div className="p-8 space-y-6 flex-1">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-4 bg-primary/10 text-primary rounded-2xl shadow-sm">
                          <SchemeIcon className="w-8 h-8" />
                        </div>
                        <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10">
                          {scheme.category}
                        </span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="rounded-xl bg-primary/10 text-primary font-black text-[10px] px-6 h-12 hover:bg-primary/20 tracking-widest uppercase dark:bg-primary/20"
                        onClick={() => handleExplainAI(scheme)}
                        disabled={isAiLoading === scheme.id}
                      >
                        {isAiLoading === scheme.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Brain className="w-4 h-4 mr-2" />}
                        Explain AI
                      </Button>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">{scheme.name}</h3>
                      <p className="text-sm font-bold text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">{scheme.description}</p>
                    </div>

                    <AnimatePresence>
                      {isTarget && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }} 
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="bg-primary/5 rounded-3xl p-6 border-2 border-dashed border-primary/20 space-y-6 overflow-hidden"
                        >
                          <div className="flex flex-col gap-4">
                            <div className="flex items-start gap-4">
                              <Volume2 className="w-6 h-6 text-primary shrink-0 mt-1" />
                              <p className="text-sm font-black text-primary/80 leading-relaxed">
                                {aiExplanation.data.explanation}
                              </p>
                            </div>
                            
                            {isSpeaking && (
                              <div className="flex gap-3 pt-2">
                                <Button size="sm" variant="destructive" className="rounded-xl font-black h-10 px-4 gap-2" onClick={handleStopSpeech}>
                                  <Square className="w-4 h-4" /> Stop
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-xl font-black h-10 px-4 gap-2 border-primary/20 text-primary" onClick={() => handleSpeak(aiExplanation.data.explanation, 'hi')}>
                                  <Languages className="w-4 h-4" /> Explan in Hindi
                                </Button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="pt-6 border-t border-slate-50 dark:border-slate-800">
                      <div className="flex items-start gap-4 bg-slate-50/50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <div className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                          <Info className="w-5 h-5 text-slate-300 dark:text-slate-500" />
                        </div>
                        <div>
                          <p className="text-[8px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest mb-1">Key Benefit</p>
                          <p className="text-xs font-black text-slate-600 dark:text-slate-300 leading-tight">{scheme.benefits}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 dark:bg-slate-900/80 p-8 flex justify-between items-center border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest">{scheme.region}</span>
                    <Button 
                      asChild
                      className="rounded-xl bg-primary hover:bg-primary/90 font-black h-14 px-8 text-sm shadow-xl shadow-primary/20 gap-2"
                    >
                      <a href={scheme.applyLink} target="_blank" rel="noopener noreferrer">
                        Apply Now <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default function SchemesPage() {
  return (
    <LanguageProvider>
      <SchemesContent />
    </LanguageProvider>
  );
}
