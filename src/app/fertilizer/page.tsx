"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Leaf, 
  FlaskConical, 
  Sparkles, 
  Sprout, 
  Info,
  Brain,
  Loader2,
  ArrowRight,
  ArrowUpDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateFertilizerPlan, FertilizerPlanOutput } from "@/ai/flows/generate-fertilizer-plan";

const MOCK_FERTILIZER_DATA = [
  { id: "tomato", crop: "Tomato", npk: "10-10-10", organic: "Vermicompost", color: "bg-red-50 text-red-600 dark:bg-red-900/20" },
  { id: "wheat", crop: "Wheat", npk: "20-20-0", organic: "Farmyard Manure", color: "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20" },
  { id: "rice", crop: "Rice", npk: "15-15-15", organic: "Green Manure", color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20" },
  { id: "potato", crop: "Potato", npk: "5-10-10", organic: "Neem Cake", color: "bg-orange-50 text-orange-600 dark:bg-orange-900/20" },
  { id: "maize", crop: "Maize", npk: "12-12-12", organic: "Bone Meal", color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20" },
  { id: "cotton", crop: "Cotton", npk: "20-10-10", organic: "Cottonseed Meal", color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20" },
  { id: "sugarcane", crop: "Sugarcane", npk: "15-05-15", organic: "Press Mud", color: "bg-green-50 text-green-600 dark:bg-green-900/20" },
  { id: "chili", crop: "Chili", npk: "14-14-14", organic: "Liquid Seaweed", color: "bg-rose-50 text-rose-600 dark:bg-rose-900/20" },
  { id: "onion", crop: "Onion", npk: "15-15-30", organic: "Poultry Manure", color: "bg-purple-50 text-purple-600 dark:bg-purple-900/20" },
  { id: "mustard", crop: "Mustard", npk: "18-18-18", organic: "Oil Cake", color: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20" },
  { id: "bajra", crop: "Bajra (Millet)", npk: "20-20-0", organic: "Compost", color: "bg-amber-50 text-amber-600 dark:bg-amber-900/20" },
  { id: "groundnut", crop: "Groundnut", npk: "10-20-20", organic: "Gypsum", color: "bg-orange-50 text-orange-700 dark:bg-orange-900/20" },
  { id: "garlic", crop: "Garlic", npk: "10-10-10", organic: "Vermicompost", color: "bg-slate-50 text-slate-600 dark:bg-slate-900/20" },
  { id: "mango", crop: "Mango", npk: "10-10-10", organic: "Bio-Fertilizer", color: "bg-green-50 text-green-700 dark:bg-green-900/20" },
  { id: "brinjal", crop: "Brinjal", npk: "12-12-12", organic: "Kitchen Waste", color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20" },
  { id: "cabbage", crop: "Brinjal", npk: "12-12-12", organic: "Kitchen Waste", color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20" },
];

function FertilizerContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState<FertilizerPlanOutput | null>(null);

  const filteredCrops = useMemo(() => {
    return MOCK_FERTILIZER_DATA
      .filter(item => item.crop.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortOrder === "asc") return a.crop.localeCompare(b.crop);
        return b.crop.localeCompare(a.crop);
      });
  }, [search, sortOrder]);

  const handleAiPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAiLoading(true);
    try {
      const result = await generateFertilizerPlan({
        crop: search || "Wheat",
        soilType: "Loamy",
        season: "Summer"
      });
      setAiPlan(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleSort = () => {
    setSortOrder(prev => prev === "asc" ? "desc" : "asc");
  };

  return (
    <div className="min-h-screen bg-transparent pb-24 lg:pb-8 transition-colors">
      <main className="w-full space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 lg:p-12 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">Fertilizer Planning</h1>
            <p className="text-sm font-bold text-slate-400 dark:text-slate-500 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-primary" />
              Nutritional schedules and organic guide
            </p>
          </div>
          
          <div className="flex-1 max-w-xl relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search for a crop guide (e.g. Mustard, Wheat)..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-16 pl-14 pr-10 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-slate-700 transition-all font-bold text-lg shadow-inner placeholder:text-slate-300 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <Card className="p-8 rounded-[3rem] bg-primary text-white border-none shadow-xl relative overflow-hidden h-full flex flex-col justify-between">
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-2 bg-white/20 w-fit px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-xl">
                  <Sparkles className="w-3 h-3" /> AI Soil Intelligence
                </div>
                <h2 className="text-3xl font-black leading-tight">Create Tailored Plan</h2>
                <p className="text-sm opacity-80 font-bold leading-relaxed">
                  Get a comprehensive fertilizer schedule based on crop, soil, and season.
                </p>
              </div>
              <Button 
                onClick={handleAiPlan}
                disabled={isAiLoading}
                className="w-full h-16 mt-8 rounded-2xl bg-white text-primary hover:bg-white/90 font-black text-lg shadow-xl relative z-10 transition-transform active:scale-95"
              >
                {isAiLoading ? <Loader2 className="animate-spin w-6 h-6" /> : "Consult AI Advisor"}
              </Button>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence>
              {aiPlan && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <Card className="p-8 lg:p-12 rounded-[3.5rem] bg-white dark:bg-slate-900 border-none shadow-2xl space-y-10 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                      <FlaskConical className="w-48 h-48 text-primary" />
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start gap-6 relative z-10">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="px-4 py-1.5 bg-primary text-white text-[10px] font-black uppercase rounded-full">AI Expert Report</span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{aiPlan.english.type}</span>
                        </div>
                        <h3 className="text-4xl font-black text-slate-800 dark:text-white">{aiPlan.cropName}</h3>
                        <p className="text-xl font-bold text-primary mt-1">Recommended: {aiPlan.npkRatio}</p>
                      </div>
                      <Button variant="ghost" className="rounded-2xl bg-slate-50 dark:bg-slate-800 font-black" onClick={() => setAiPlan(null)}>Close Guide</Button>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 relative z-10">
                      <div className="space-y-10">
                        <div className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-dashed border-primary/20">
                          <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-4">Easy Explanation / आसान स्पष्टीकरण</h4>
                          <p className="text-lg font-bold text-slate-700 dark:text-slate-200 leading-relaxed italic">"{aiPlan.english.easyExplanation}"</p>
                          <p className="text-lg font-bold text-primary mt-4 leading-relaxed italic">"{aiPlan.hindi.easyExplanation}"</p>
                        </div>

                        <div className="space-y-6">
                          <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <FlaskConical className="w-5 h-5 text-primary" /> Nutrient Breakdown / पोषक तत्व
                          </h4>
                          <div className="space-y-6">
                            {aiPlan.english.nutrients.map((n, i) => (
                              <div key={i} className="space-y-2">
                                <div className="flex justify-between items-end">
                                  <span className="font-black text-slate-700 dark:text-slate-300 text-sm">
                                    {n.name === 'Nitrogen' ? '🌿 Nitrogen / नाइट्रोजन' : n.name === 'Phosphorus' ? '🌸 Phosphorus / फास्फोरस' : '🛡️ Potassium / पोटेशियम'}
                                  </span>
                                  <span className="font-black text-primary text-lg">{n.percentage}%</span>
                                </div>
                                <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700">
                                  <motion.div 
                                    initial={{ width: 0 }} 
                                    animate={{ width: `${n.percentage}%` }}
                                    transition={{ duration: 1, delay: 0.2 }}
                                    className={`h-full ${n.name === 'Nitrogen' ? 'bg-green-500' : n.name === 'Phosphorus' ? 'bg-blue-500' : 'bg-yellow-500'} shadow-[0_0_10px_rgba(0,0,0,0.1)]`} 
                                  />
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 italic">{n.role}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-10">
                        <section className="space-y-4">
                          <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Info className="w-5 h-5 text-blue-500" /> How to Apply / कैसे इस्तेमाल करें
                          </h4>
                          <div className="space-y-3">
                            {aiPlan.english.howToApply.map((step, i) => (
                              <div key={i} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">{step}</p>
                                <p className="text-xs font-black text-primary">{aiPlan.hindi.howToApply[i]}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="p-8 bg-red-50 dark:bg-red-950/20 rounded-[2.5rem] border-2 border-red-100 dark:border-red-900/30">
                          <h4 className="text-xs font-black text-red-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                            ⚠️ Warning / चेतावनी
                          </h4>
                          <ul className="space-y-3">
                            {aiPlan.english.warnings.map((w, i) => (
                              <li key={i} className="text-xs font-bold text-red-800 dark:text-red-200">
                                • {w} <br />
                                <span className="opacity-60 text-[10px]">{aiPlan.hindi.warnings[i]}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="font-black text-slate-300 dark:text-slate-600 uppercase text-[10px] tracking-widest">Agricultural Catalog</h3>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={toggleSort}
                    className="text-primary font-black text-[10px] tracking-widest bg-slate-50 dark:bg-slate-800 rounded-xl px-4"
                  >
                    <ArrowUpDown className="w-3 h-3 mr-2" /> SORT: {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCrops.map((item) => (
                  <motion.div key={item.id} whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                    <Card 
                      onClick={() => {
                        setSearch(item.crop);
                        handleAiPlan({ preventDefault: () => {} } as any);
                      }}
                      className="p-8 rounded-[2.5rem] border-none shadow-md hover:shadow-lg transition-all bg-white dark:bg-slate-900 flex flex-col justify-between group cursor-pointer h-[320px]"
                    >
                      <div className="space-y-6">
                        <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center shadow-md transition-transform`}>
                          <Sprout className="w-8 h-8" />
                        </div>
                        <div>
                          <h4 className="font-black text-2xl text-slate-800 dark:text-white">{item.crop}</h4>
                          <div className="flex flex-col gap-2 mt-4">
                            <span className="flex items-center gap-3 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                              <FlaskConical className="w-4 h-4 text-primary opacity-30" /> NPK {item.npk}
                            </span>
                            <span className="flex items-center gap-3 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                              <Leaf className="w-4 h-4 text-primary opacity-30" /> {item.organic}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-6 mt-4 border-t border-slate-50 dark:border-slate-800">
                        <span className="text-[10px] font-black uppercase text-primary tracking-widest">View Guide</span>
                        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function FertilizerPage() {
  return (
    <LanguageProvider>
      <FertilizerContent />
    </LanguageProvider>
  );
}
