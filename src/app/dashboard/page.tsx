
"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Camera, 
  ThermometerSun, 
  Leaf, 
  AlertTriangle, 
  BadgeCheck,
  ChevronRight,
  MapPin,
  Bug,
  Search,
  ArrowUpRight,
  Activity,
  Phone
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useMemo, useState, useEffect } from "react";

const HEALTH_DATA = [
  { day: "Jun 1", score: 90 },
  { day: "Jun 5", score: 85 },
  { day: "Jun 10", score: 82 },
  { day: "Jun 15", score: 78 },
  { day: "Jun 20", score: 80 },
];

export default function DashboardPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const db = useFirestore();
  const [command, setCommand] = useState("");
  const [farmerName, setFarmerName] = useState("Farmer Rajesh");
  const [farmerPhone, setFarmerPhone] = useState("");
  const [location, setLocation] = useState("Ludhiana, Punjab");

  useEffect(() => {
    // Load stored profile data
    const savedName = localStorage.getItem("farmerName");
    const savedPhone = localStorage.getItem("farmerPhone");
    if (savedName) setFarmerName(savedName);
    if (savedPhone) setFarmerPhone(savedPhone);

    // Load stored location or request new one
    const savedLocation = localStorage.getItem("farmerLocation");
    if (savedLocation) {
      setLocation(savedLocation);
    } else {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const locString = `Region (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
            setLocation(locString);
            localStorage.setItem("farmerLocation", locString);
            window.dispatchEvent(new CustomEvent("location-updated", { detail: locString }));
          },
          () => {
            // Geolocation handled silently
          }
        );
      }
    }
  }, []);

  // Real-time stats queries
  const reportsQuery = useMemo(() => db ? query(collection(db, "diseaseReports")) : null, [db]);
  const pestQuery = useMemo(() => db ? query(collection(db, "pestReports")) : null, [db]);
  const latestReportQuery = useMemo(() => db ? query(collection(db, "diseaseReports"), orderBy("date", "desc"), limit(1)) : null, [db]);

  const { data: reports } = useCollection(reportsQuery);
  const { data: pests } = useCollection(pestQuery);
  const { data: latestReports } = useCollection(latestReportQuery);

  const totalScans = reports?.length || 0;
  const detectedDiseases = reports?.filter(r => r.problem !== 'Healthy').length || 0;
  const pestAlerts = pests?.length || 0;
  const latestReport = latestReports && latestReports.length > 0 ? latestReports[0] : null;

  const overviewStats = [
    { label: t.totalScans, value: totalScans.toString(), sub: "Total History", icon: Camera, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20", href: "/history" },
    { label: t.detectedDiseases, value: detectedDiseases.toString(), sub: t.actionNeeded, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50 dark:bg-red-900/20", href: "/history" },
    { label: t.pestAlerts, value: pestAlerts.toString(), sub: "Recent Detections", icon: Bug, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20", href: "/pest-detection" },
    { label: t.govtSchemes, value: "4", sub: "National Programs", icon: BadgeCheck, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20", href: "/schemes" },
  ];

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (command.toLowerCase().includes("scan")) router.push("/scan");
    else if (command.toLowerCase().includes("report")) router.push("/history");
    else if (command.toLowerCase().includes("fertilizer")) router.push("/fertilizer");
    setCommand("");
  };

  return (
    <div className="flex flex-col gap-8 w-full animate-in fade-in duration-500 pb-20">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-card dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">{t.hello}, {farmerName} 👋</h1>
          <div className="flex flex-wrap items-center gap-4 text-slate-400 font-bold text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              {location}
            </div>
            {farmerPhone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary" />
                {farmerPhone}
              </div>
            )}
            <span className="text-primary hidden sm:inline">• {t.locationCondition}</span>
          </div>
        </div>

        <form onSubmit={handleCommand} className="flex-1 max-w-xl relative group">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-2 text-slate-300 group-focus-within:text-primary transition-colors">
            <Search className="w-6 h-6" />
          </div>
          <input 
            type="text" 
            placeholder="Type command (e.g., 'Scan crop')" 
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="w-full h-16 pl-14 pr-16 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 focus:bg-background dark:focus:bg-slate-700 transition-all font-bold text-lg shadow-inner outline-none placeholder:text-slate-300 text-slate-800 dark:text-white"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-xl hover:scale-105 transition-transform shadow-lg shadow-primary/20">
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Overview Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, i) => (
          <Card 
            key={i} 
            className="p-6 rounded-[2.5rem] border-none shadow-md bg-card dark:bg-slate-900 hover:shadow-lg transition-all group cursor-pointer"
            onClick={() => router.push(stat.href)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{t.live}</span>
            </div>
            <h3 className="text-3xl font-black text-slate-800 dark:text-white">{stat.value}</h3>
            <p className="text-sm font-bold text-slate-400 mt-1">{stat.label}</p>
            <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">{stat.sub}</span>
              <ChevronRight className="w-4 h-4 text-slate-200 dark:text-slate-700" />
            </div>
          </Card>
        ))}
      </div>

      {/* Main Intelligence Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-8 rounded-[3rem] border-none shadow-xl bg-card dark:bg-slate-900 space-y-8 overflow-hidden relative">
          <div className="flex items-center justify-between relative z-10">
            <div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
                <Activity className="w-6 h-6 text-primary" />
                {t.intelligencePanel}
              </h2>
              <p className="text-sm font-bold text-slate-400 mt-1">{t.advancedAnalysis}</p>
            </div>
            <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl font-black text-[10px] tracking-widest uppercase">
              {t.liveFeed}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
              <div className="relative flex items-center justify-center mb-4">
                <svg className="w-32 h-32">
                  <circle className="text-slate-200 dark:text-slate-700" strokeWidth="8" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                  <motion.circle 
                    initial={{ strokeDashoffset: 364 }}
                    animate={{ strokeDashoffset: 364 - (364 * 78) / 100 }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="text-primary" strokeWidth="8" strokeDasharray={364} strokeLinecap="round" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-primary">78</span>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{t.stable}</span>
                </div>
              </div>
              <h4 className="text-lg font-black text-slate-700 dark:text-white">{t.healthScore}</h4>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-orange-50 dark:bg-orange-950/20 rounded-[2rem] border border-orange-100 dark:border-orange-900/30">
                  <div className="flex justify-between items-center mb-3">
                    <Bug className="w-6 h-6 text-orange-600" />
                    <span className="text-[9px] font-black text-orange-600 uppercase tracking-widest">Medium Risk</span>
                  </div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400">{t.pestInfestationRisk}</p>
                  <div className="w-full h-2 bg-orange-200/50 dark:bg-orange-900/30 rounded-full mt-3">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: '45%' }} />
                  </div>
                </div>
                <div className="p-6 bg-blue-50 dark:bg-blue-950/20 rounded-[2rem] border border-blue-100 dark:border-blue-900/30">
                  <div className="flex justify-between items-center mb-3">
                    <ThermometerSun className="w-6 h-6 text-blue-600" />
                    <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">High Humidity</span>
                  </div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400">{t.weatherFungalRisk}</p>
                  <div className="w-full h-2 bg-blue-200/50 dark:bg-blue-900/30 rounded-full mt-3">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '82%' }} />
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">{t.latestDiagnostic}</p>
                {latestReport ? (
                  <div className="flex items-center gap-4 cursor-pointer" onClick={() => router.push(`/results/${latestReport.id}`)}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${latestReport.problem === 'Healthy' ? 'bg-green-100 dark:bg-green-900/40' : 'bg-red-100 dark:bg-red-900/40'}`}>
                      {latestReport.problem === 'Healthy' ? <BadgeCheck className="w-6 h-6 text-green-600" /> : <AlertTriangle className="w-6 h-6 text-red-600" />}
                    </div>
                    <div>
                      <p className="text-lg font-black text-slate-800 dark:text-white">{latestReport.crop} – {latestReport.problem}</p>
                      <p className="text-[10px] font-bold text-slate-400">Confidence: {latestReport.confidence} • {new Date(latestReport.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 text-slate-300 dark:text-slate-600 italic">
                    <Camera className="w-10 h-10" />
                    <p className="text-sm font-bold">No scans recorded yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-50 dark:border-slate-800 relative z-10">
            <h4 className="text-lg font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              {t.cropHealthHistory}
            </h4>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={HEALTH_DATA}>
                  <defs>
                    <linearGradient id="colorScoreLarge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 800 }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#16a34a" strokeWidth={4} fillOpacity={1} fill="url(#colorScoreLarge)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* Alerts & Insights Panel */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-8 rounded-[3rem] border-none shadow-xl bg-slate-900 text-white space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/10 rounded-2xl">
                <AlertTriangle className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-xl font-black">{t.nearbyRisks}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.regionalAlert}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-black text-sm text-yellow-400">Early Blight</h4>
                  <span className="text-[8px] font-black bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded-full uppercase">Spreading</span>
                </div>
                <p className="text-xs text-slate-300 font-medium">Detected in 42% of nearby farms this week.</p>
              </div>

              <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-black text-sm text-blue-400">Weather Risk</h4>
                  <span className="text-[8px] font-black bg-blue-400/20 text-blue-400 px-2 py-0.5 rounded-full uppercase">Monsoon</span>
                </div>
                <p className="text-xs text-slate-300 font-medium">High humidity (82%) detected for 48 hours.</p>
              </div>
            </div>

            <Button className="w-full h-14 rounded-2xl bg-white text-slate-900 hover:bg-white/90 font-black text-sm">
              {t.viewAllAlerts}
            </Button>
          </Card>

          <Card className="p-8 rounded-[3rem] border-none shadow-md bg-card dark:bg-slate-900 space-y-6 transition-colors">
            <h3 className="font-black text-xl dark:text-white flex items-center gap-3">
              <BadgeCheck className="w-6 h-6 text-primary" />
              {t.topScheme}
            </h3>
            <div className="p-6 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/10">
              <h4 className="font-black text-primary text-base mb-2">PM Fasal Bima</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mb-4">Protect crops against natural calamities.</p>
              <Button onClick={() => router.push("/schemes")} className="w-full h-12 rounded-xl font-black bg-primary text-sm shadow-md shadow-primary/20">
                {t.applyNow}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Smart Farming Tools Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-slate-800 dark:text-white px-2">{t.smartTools}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ToolCard 
            onClick={() => router.push("/scan")}
            icon={Camera} 
            title={t.scanCrop} 
            desc={t.scanCropDesc} 
            color="bg-green-500" 
          />
          <ToolCard 
            onClick={() => router.push("/advisor")}
            icon={Activity} 
            title={t.smartAdvice} 
            desc={t.aiAdvisorDesc} 
            color="bg-purple-500" 
          />
          <ToolCard 
            onClick={() => router.push("/fertilizer")}
            icon={Leaf} 
            title={t.fertilizerGuide} 
            desc={t.soilNutritionDesc} 
            color="bg-blue-500" 
          />
          <ToolCard 
            onClick={() => router.push("/pest-detection")}
            icon={Bug} 
            title={t.pestDetection} 
            desc={t.pestShieldDesc} 
            color="bg-orange-500" 
          />
        </div>
      </div>
    </div>
  );
}

function ToolCard({ icon: Icon, title, desc, color, onClick }: any) {
  return (
    <motion.button 
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="p-8 rounded-[2.5rem] bg-card dark:bg-slate-900 border-none shadow-md text-left group flex flex-col justify-between h-[280px] transition-all hover:shadow-lg"
    >
      <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg transition-transform`}>
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <h4 className="text-xl font-black text-slate-800 dark:text-white mb-2">{title}</h4>
        <p className="text-sm font-bold text-slate-400 leading-tight">{desc}</p>
      </div>
      <div className="flex justify-end pt-4">
        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full group-hover:bg-primary/10 group-hover:text-primary transition-colors">
          <ChevronRight className="w-6 h-6" />
        </div>
      </div>
    </motion.button>
  );
}
