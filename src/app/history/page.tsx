
"use client";

import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Calendar, 
  Info, 
  Filter, 
  Trash2, 
  Share2,
  Loader2,
  FileX,
  MapPin,
  TrendingUp,
  Search
} from "lucide-react";
import Image from "next/image";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, deleteDoc, doc } from "firebase/firestore";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

function HistoryContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");

  const reportsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "diseaseReports"), orderBy("date", "desc"));
  }, [db]);

  const { data: reports, loading } = useCollection(reportsQuery);

  const filteredReports = useMemo(() => {
    if (!reports) return [];
    return reports.filter(r => 
      r.crop?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      r.problem?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [reports, searchTerm]);

  const handleDelete = (e: React.MouseEvent, reportId: string) => {
    e.stopPropagation();
    if (!db) return;
    
    const docRef = doc(db, "diseaseReports", reportId);
    deleteDoc(docRef).catch(async () => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    });
  };

  return (
    <div className="min-h-screen bg-transparent pb-24 lg:pb-8 transition-colors">
      <main className="w-full space-y-8">
        {/* Balanced Workspace Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 lg:p-12 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">Scan History</h1>
            <p className="text-sm font-bold text-slate-400 dark:text-slate-500 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Manage and analyze your diagnostic records
            </p>
          </div>
          
          <div className="flex-1 max-w-xl relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by crop or disease..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-16 pl-14 pr-10 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 focus:bg-white dark:focus:bg-slate-700 transition-all font-bold text-lg shadow-inner placeholder:text-slate-300 dark:text-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="font-black text-slate-300 dark:text-slate-600 text-sm tracking-widest uppercase">Synchronizing reports...</p>
          </div>
        ) : filteredReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredReports.map((report: any) => (
              <motion.div key={report.id} whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
                <Card 
                  onClick={() => router.push(`/results/${report.id}`)} 
                  className="rounded-[2.5rem] overflow-hidden border-none shadow-lg bg-white dark:bg-slate-900 flex flex-col cursor-pointer transition-all active:scale-95 group h-full"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <Image 
                      src={report.imageUrl || "https://picsum.photos/seed/crop/400/300"} 
                      alt={report.crop} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute top-4 left-4">
                      <div className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg ${
                        report.problem === 'Healthy' 
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white'
                      }`}>
                        {report.problem === 'Healthy' ? 'Healthy' : 'Affected'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-4">
                      <div className="min-w-0">
                        <h4 className="font-black text-xl text-slate-800 dark:text-white truncate">{report.problem}</h4>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-widest">
                          {report.crop} • {report.date ? format(new Date(report.date), "MMM d, yyyy") : "N/A"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto space-y-4">
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1.5 font-black text-primary uppercase tracking-wider">
                          <TrendingUp className="w-3.5 h-3.5" /> Confidence: {report.confidence}
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 font-bold">
                          <MapPin className="w-3.5 h-3.5" /> Punjab
                        </div>
                      </div>
                      
                      <div className="flex gap-2 pt-4 border-t border-slate-50 dark:border-slate-800">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="flex-1 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black text-xs hover:bg-primary/10 hover:text-primary transition-all"
                          onClick={(e) => { e.stopPropagation(); }}
                        >
                          <Share2 className="w-3.5 h-3.5 mr-2" /> Share
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-11 w-11 rounded-xl text-slate-300 dark:text-slate-600 hover:text-destructive hover:bg-destructive/10 transition-all"
                          onClick={(e) => handleDelete(e, report.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="w-full min-h-[500px] p-8 lg:p-24 rounded-[3rem] border-none shadow-xl bg-white dark:bg-slate-900 text-center flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
              <FileX className="w-12 h-12 text-slate-200 dark:text-slate-700" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">No diagnostic reports yet</h3>
            <p className="text-slate-400 dark:text-slate-500 font-bold text-sm max-w-sm mx-auto mt-2 leading-relaxed">
              Start your first crop scan to see AI-powered health analysis records here.
            </p>
            <Button onClick={() => router.push("/scan")} className="h-16 rounded-2xl px-12 font-black mt-10 bg-primary text-lg big-button-shadow hover:scale-105 transition-transform active:scale-95">
              Scan Your First Crop
            </Button>
          </Card>
        )}

        <div className="flex items-center justify-center gap-3 py-12 opacity-30">
          <Info className="w-4 h-4 dark:text-white" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] dark:text-white">Secure Cloud Synchronized Storage</p>
        </div>
      </main>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <LanguageProvider>
      <HistoryContent />
    </LanguageProvider>
  );
}
