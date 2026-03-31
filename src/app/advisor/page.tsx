"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Sparkles, 
  Sprout, 
  Calendar, 
  ShieldCheck, 
  Loader2, 
  FlaskConical, 
  Clock,
  Share2,
  HelpCircle,
  Send,
  AlertTriangle,
  MessageSquare,
  ChevronRight,
  Brain,
  Droplets,
  DollarSign,
  Download,
  Square,
  Languages
} from "lucide-react";
import { generateSmartCropAdvice, SmartCropAdviceOutput } from "@/ai/flows/generate-smart-crop-advice";
import { motion, AnimatePresence } from "framer-motion";
import { useFirestore, useUser, useCollection } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { toast } from "@/hooks/use-toast";

function AdvisorContent() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const reportRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<SmartCropAdviceOutput | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [form, setForm] = useState({
    crop: "",
    location: "Punjab, India",
    season: "Monsoon",
    landSize: "",
    question: ""
  });

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  const recentQuery = db ? query(collection(db, "advisorQueries"), orderBy("date", "desc"), limit(6)) : null;
  const { data: recentQueries } = useCollection(recentQuery);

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

  const handleDownloadPDF = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const getAdvice = async (overrideQuestion?: string) => {
    const activeQuestion = overrideQuestion || form.question;
    if (!form.crop || !activeQuestion) return;

    setLoading(true);
    try {
      const result = await generateSmartCropAdvice({
        ...form,
        landSize: form.landSize ? parseFloat(form.landSize) : undefined,
        question: activeQuestion
      });
      setAdvice(result);

      if (db) {
        const queryData = {
          userId: user?.uid || "anonymous",
          crop: form.crop,
          location: form.location,
          season: form.season,
          landSize: form.landSize ? parseFloat(form.landSize) : 0,
          question: activeQuestion,
          response: result,
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        };
        addDoc(collection(db, "advisorQueries"), queryData).catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: "advisorQueries",
            operation: "create",
            requestResourceData: queryData
          });
          errorEmitter.emit("permission-error", permissionError);
        });
      }

      handleSpeak(result.explanation);

    } catch (err: any) {
      console.error("Advisor error:", err);
      toast({
        variant: "destructive",
        title: "Technical AI Error",
        description: err.message || String(err)
      });
    } finally {
      setLoading(false);
    }
  };

  const QUICK_TOPICS = [
    { label: "Planting Time", icon: Calendar, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20", question: "What is the best planting time for this crop in my location?" },
    { label: "Fertilizer", icon: FlaskConical, color: "text-green-600 bg-green-50 dark:bg-green-900/20", question: "Which fertilizers should I use for better yield?" },
    { label: "Disease Prevention", icon: ShieldCheck, color: "text-orange-600 bg-orange-50 dark:bg-orange-900/20", question: "How can I prevent common diseases for this crop?" },
    { label: "Full Harvest Plan", icon: Sprout, color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20", question: "Give me a full irrigation, fertilizer, and pesticide plan for my land." }
  ];

  return (
    <div className="min-h-screen bg-transparent pb-20 lg:pb-0 print:bg-white print:pb-0 transition-colors">
      <main className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block">
          
          {/* Column 1: Config & Topics */}
          <div className="lg:col-span-4 space-y-6 print:hidden">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary text-white rounded-2xl">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-black dark:text-white">Advisor Setup</h2>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Select Crop</label>
                      <Input 
                        placeholder="e.g., Tomato" 
                        value={form.crop}
                        onChange={(e) => setForm({...form, crop: e.target.value})}
                        className="h-14 rounded-2xl border-2 border-slate-50 dark:border-slate-800 focus:border-primary focus-visible:ring-0 font-bold px-4 bg-slate-50/50 dark:bg-slate-800/50 dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Season</label>
                      <Select value={form.season} onValueChange={(v) => setForm({...form, season: v})}>
                        <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-50 dark:border-slate-800 font-bold bg-slate-50/50 dark:bg-slate-800/50 dark:text-white">
                          <SelectValue placeholder="Season" />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-slate-900 dark:border-slate-800 dark:text-white">
                          <SelectItem value="Monsoon">Monsoon</SelectItem>
                          <SelectItem value="Winter">Winter</SelectItem>
                          <SelectItem value="Summer">Summer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Land Size (sq ft)</label>
                    <div className="relative">
                      <Square className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input 
                        type="number"
                        placeholder="e.g., 5000" 
                        value={form.landSize}
                        onChange={(e) => setForm({...form, landSize: e.target.value})}
                        className="h-14 pl-12 rounded-2xl border-2 border-slate-50 dark:border-slate-800 focus:border-primary focus-visible:ring-0 font-bold bg-slate-50/50 dark:bg-slate-800/50 dark:text-white" 
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quick Inquiries</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                      {QUICK_TOPICS.map((topic) => (
                        <button
                          key={topic.label}
                          onClick={() => {
                            setForm({...form, question: topic.question});
                            getAdvice(topic.question);
                          }}
                          disabled={loading || !form.crop}
                          className="flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-50 dark:border-slate-800 hover:border-primary/20 bg-slate-50/50 dark:bg-slate-800/50 transition-all text-left disabled:opacity-50 group"
                        >
                          <div className={`p-2.5 rounded-xl ${topic.color} group-hover:scale-110 transition-transform`}>
                            <topic.icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <span className="text-xs font-black block text-slate-700 dark:text-slate-200">{topic.label}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">Tap to get steps</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-200 dark:text-slate-700" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            <Card className="hidden lg:block p-8 rounded-[3rem] bg-slate-900 text-white border-none shadow-xl">
              <h3 className="text-sm font-black flex items-center gap-2 mb-6">
                <Clock className="w-4 h-4 text-primary" />
                Your Recent Inquiries
              </h3>
              <div className="space-y-4">
                {recentQueries?.map((q: any) => (
                  <div key={q.id} className="p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 cursor-pointer transition-all" onClick={() => setAdvice(q.response)}>
                    <p className="text-xs font-bold text-primary mb-1">{q.crop} • {q.season}</p>
                    <p className="text-[10px] font-medium text-slate-400 line-clamp-2 italic">"{q.question}"</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Column 2: Interaction & Results */}
          <div className="lg:col-span-8 space-y-6 print:block">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="print:hidden">
              <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl">
                <div className="relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 p-2 bg-primary/10 rounded-xl">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <Input 
                    placeholder="Ask a specific question (e.g. How to get better yield?)" 
                    value={form.question}
                    onChange={(e) => setForm({...form, question: e.target.value})}
                    className="h-20 rounded-[2rem] border-2 border-slate-100 dark:border-slate-800 focus:border-primary focus-visible:ring-0 text-lg font-bold pl-16 pr-20 shadow-inner bg-slate-50/30 dark:bg-slate-800/30 dark:text-white" 
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <Button 
                      size="icon" 
                      onClick={() => getAdvice()}
                      disabled={loading || !form.crop || !form.question}
                      className="rounded-2xl w-14 h-14 bg-primary big-button-shadow"
                    >
                      {loading ? <Loader2 className="animate-spin w-6 h-6" /> : <Send className="w-6 h-6" />}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>

            <AnimatePresence mode="wait">
              {advice ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <Card ref={reportRef} className="p-8 lg:p-12 rounded-[3.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 print:shadow-none print:p-0">
                    {/* Header of Report */}
                    <div className="flex items-start justify-between mb-8 print:border-b-2 print:border-primary print:pb-6">
                      <div className="flex items-center gap-5">
                        <div className="p-5 bg-primary/10 text-primary rounded-[2rem] print:hidden">
                          <Sparkles className="w-10 h-10" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-black text-slate-800 dark:text-white">AgroDoctor Intelligence Report</h2>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full">{form.crop} Advisor</span>
                            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">• {form.landSize || '0'} sq ft</span>
                            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">• {new Date().toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 print:hidden">
                        <Button variant="outline" size="icon" className="rounded-full dark:border-slate-800 dark:text-white" onClick={handleDownloadPDF}>
                          <Download className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-full bg-slate-50 dark:bg-slate-800 lg:flex hidden">
                          <Share2 className="w-5 h-5 text-slate-400" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="space-y-8">
                        <div>
                          <div className="flex items-center justify-between mb-3 px-1">
                            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Expert Analysis</p>
                            {isSpeaking && (
                              <div className="flex gap-2">
                                <Button size="sm" variant="destructive" className="h-7 text-[9px] font-black rounded-lg gap-1 px-2" onClick={handleStopSpeech}>
                                  <Square className="w-3 h-3" /> STOP
                                </Button>
                                <Button size="sm" variant="outline" className="h-7 text-[9px] font-black rounded-lg gap-1 px-2 border-primary/20 text-primary" onClick={() => handleSpeak(advice.explanation, 'hi')}>
                                  <Languages className="w-3 h-3" /> HINDI
                                </Button>
                              </div>
                            )}
                          </div>
                          <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-bold italic border-l-4 border-primary pl-6">
                            "{advice.explanation}"
                          </p>
                        </div>

                        {/* Irrigation & Water */}
                        {advice.irrigation && (
                          <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-800">
                            <div className="flex items-center gap-3 mb-4">
                              <Droplets className="w-5 h-5 text-blue-600" />
                              <h3 className="font-black text-blue-900 dark:text-blue-300">Irrigation Plan</h3>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-[8px] font-black text-blue-400 uppercase">Water Needed</p>
                                <p className="text-sm font-bold text-blue-800 dark:text-blue-200">{advice.irrigation.liters}</p>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-blue-400 uppercase">Frequency</p>
                                <p className="text-sm font-bold text-blue-800 dark:text-blue-200">{advice.irrigation.frequency}</p>
                              </div>
                            </div>
                            <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-3 italic">Best Time: {advice.irrigation.timing}</p>
                          </div>
                        )}

                        {/* Budget Estimation */}
                        {advice.budgetEstimation && (
                          <div className="p-6 bg-slate-900 dark:bg-black rounded-3xl text-white">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <DollarSign className="w-5 h-5 text-primary" />
                                <h3 className="font-black">Budget Estimate</h3>
                              </div>
                              <span className="text-xl font-black text-primary">{advice.budgetEstimation.total}</span>
                            </div>
                            <div className="space-y-2">
                              {advice.budgetEstimation.breakdown.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-[10px] font-bold border-b border-white/10 pb-1">
                                  <span className="text-slate-400">{item.item}</span>
                                  <span>{item.cost}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {advice.warning && (
                          <div className="p-6 bg-red-50 dark:bg-red-900/20 border-2 border-dashed border-red-100 dark:border-red-800 rounded-3xl flex items-start gap-4">
                            <div className="p-2 bg-red-100 dark:bg-red-900/40 text-red-600 rounded-xl shrink-0">
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-red-700 uppercase tracking-widest mb-1">Critical Warning</p>
                              <p className="text-sm font-bold text-red-900 dark:text-red-200 leading-relaxed">{advice.warning}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-8">
                        <div>
                          <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-4 ml-1">Step-by-Step Guidance</p>
                          <div className="space-y-4">
                            {advice.steps.map((step, idx) => (
                              <motion.div 
                                key={idx} 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="flex gap-4 items-start bg-slate-50/50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md transition-all group"
                              >
                                <div className="w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center shrink-0 font-black text-xs shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                                  {idx + 1}
                                </div>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-300 leading-tight pt-1.5">{step}</p>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        {/* Fertilizer Detail */}
                        {advice.fertilizerDetail && (
                          <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-3xl border border-green-100 dark:border-green-800">
                            <div className="flex items-center gap-3 mb-4">
                              <FlaskConical className="w-5 h-5 text-green-600" />
                              <h3 className="font-black text-green-900 dark:text-green-300">Nutrition Guide</h3>
                            </div>
                            <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-3">{advice.fertilizerDetail.quantity} total requirement.</p>
                            <div className="flex flex-wrap gap-2">
                              {advice.fertilizerDetail.types.map(t => (
                                <span key={t} className="px-3 py-1 bg-white dark:bg-slate-800 rounded-lg text-[9px] font-black text-green-600 dark:text-green-400 border border-green-100 dark:border-green-800 uppercase">{t}</span>
                              ))}
                            </div>
                            <p className="text-[10px] font-bold text-green-500 dark:text-green-400 mt-4">Apply during: {advice.fertilizerDetail.timing}</p>
                          </div>
                        )}

                        {/* Pesticide Detail */}
                        {advice.pesticideDetail && (
                          <div className="p-6 bg-orange-50 dark:bg-orange-900/20 rounded-3xl border border-orange-100 dark:border-orange-800">
                            <div className="flex items-center gap-3 mb-4">
                              <ShieldCheck className="w-5 h-5 text-orange-600" />
                              <h3 className="font-black text-orange-900 dark:text-orange-300">Crop Protection</h3>
                            </div>
                            <p className="text-xs font-bold text-orange-700 dark:text-orange-400 mb-2">{advice.pesticideDetail.quantity} application suggested.</p>
                            <p className="text-[10px] font-bold text-orange-600 dark:text-orange-400 mb-2">Schedule: {advice.pesticideDetail.timing}</p>
                            <div className="p-3 bg-white/50 dark:bg-slate-800/50 rounded-xl text-[9px] font-bold text-orange-400 italic">
                              Note: {advice.pesticideDetail.safety}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 mt-12 pt-8 border-t border-slate-50 dark:border-slate-800 print:hidden">
                      <Button variant="outline" className="flex-1 h-16 rounded-2xl border-2 border-slate-100 dark:border-slate-800 font-black text-lg dark:text-white" onClick={() => setAdvice(null)}>
                        Ask New Question
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="flex flex-col items-center justify-center py-24 text-center print:hidden"
                >
                  <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-xl mb-6 relative transition-colors">
                    <Sprout className="w-12 h-12 text-slate-200 dark:text-slate-700" />
                    <div className="absolute -top-1 -right-1 p-2 bg-primary rounded-full animate-bounce">
                      <HelpCircle className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-slate-400 dark:text-slate-500">Advisor Ready</h3>
                  <p className="text-slate-400 dark:text-slate-500 text-sm font-bold mt-2 max-w-sm">
                    Enter crop details and land size. Get expert plans for irrigation, budget, and protection.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdvisorPage() {
  return (
    <LanguageProvider>
      <AdvisorContent />
    </LanguageProvider>
  );
}
