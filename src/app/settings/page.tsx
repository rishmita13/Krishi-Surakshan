
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Bell,
  ShieldAlert,
  LogOut,
  Trash2,
  ChevronRight,
  MapPin,
  Phone,
  Save,
  Loader2,
  Smartphone,
  Download,
  Database,
  Settings as SettingsIcon,
} from "lucide-react";
import { useFirestore, useUser, useAuth } from "@/firebase";
import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where } from "firebase/firestore";
import { signOut, deleteUser } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    location: "Punjab, India",
    phone: ""
  });

  const [notifs, setNotifs] = useState({
    weather: true,
    disease: true,
    schemes: true
  });

  useEffect(() => {
    if (authLoading) return;
    
    const loadProfile = async () => {
      // Try Firestore first
      if (db && user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setProfile({
              name: data.name || "",
              location: data.location || "Punjab, India",
              phone: data.phone || ""
            });
            if (data.notifications) setNotifs(data.notifications);
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error("Error loading Firestore profile:", err);
        }
      }

      // Fallback to localStorage
      const savedName = localStorage.getItem("farmerName") || "";
      const savedPhone = localStorage.getItem("farmerPhone") || "";
      const savedLocation = localStorage.getItem("farmerLocation") || "Punjab, India";
      
      setProfile({
        name: savedName,
        phone: savedPhone,
        location: savedLocation
      });
      setLoading(false);
    };

    loadProfile();
  }, [db, user, authLoading]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      // Save to localStorage immediately
      localStorage.setItem("farmerName", profile.name);
      localStorage.setItem("farmerPhone", profile.phone);
      localStorage.setItem("farmerLocation", profile.location);
      
      // Update the UI globally via custom events
      window.dispatchEvent(new CustomEvent("profile-updated", { detail: profile.name }));
      window.dispatchEvent(new CustomEvent("phone-updated", { detail: profile.phone }));
      window.dispatchEvent(new CustomEvent("location-updated", { detail: profile.location }));

      // Save to Firestore if user exists
      if (db && user) {
        const userRef = doc(db, "users", user.uid);
        const updateData = {
          userId: user.uid,
          name: profile.name,
          location: profile.location,
          phone: profile.phone,
          notifications: notifs,
          language: language,
          updatedAt: new Date().toISOString()
        };
        await setDoc(userRef, updateData, { merge: true });
      }
      
      toast({ 
        title: t.profileUpdated, 
        description: t.updateSuccess 
      });
    } catch (err) {
      console.error(err);
      toast({ 
        variant: "destructive", 
        title: t.updateFailed, 
        description: "Could not save settings." 
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    if (!db || !user) return;
    setExporting(true);
    toast({ title: t.preparingExport, description: "Creating your agricultural record..." });
    
    try {
      const diseaseReportsRef = collection(db, "diseaseReports");
      const q = query(diseaseReportsRef, where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      if (data.length === 0) {
        toast({ title: "No data found", description: "You don't have any reports yet." });
        setExporting(false);
        return;
      }

      const headers = Object.keys(data[0]).join(",");
      const rows = data.map(obj => Object.values(obj).map(val => `"${val}"`).join(","));
      const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows.join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `AgroDoctor_History_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({ title: "Export Complete", description: "Your data has been downloaded." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Export Failed", description: "Could not generate report." });
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    if (auth) await signOut(auth);
    router.push("/");
  };

  const handleDeleteAccount = async () => {
    if (!auth?.currentUser || !db) return;
    try {
      const userId = auth.currentUser.uid;
      await updateDoc(doc(db, "users", userId), { status: 'deleted' });
      await deleteUser(auth.currentUser);
      router.push("/");
      toast({ title: "Account Deleted", description: "Your data has been erased." });
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Action Failed", description: "Please re-authenticate to delete account." });
    }
  };

  if (loading || authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="relative">
          <Loader2 className="w-16 h-16 animate-spin text-primary opacity-20" />
          <SettingsIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary animate-pulse" />
        </div>
        <p className="font-black text-slate-400 uppercase tracking-[0.2em] text-[10px]">Syncing Preferences...</p>
      </div>
    );
  }

  return (
    <div className="w-full pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 lg:p-12 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <SettingsIcon className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">{t.settings}</h1>
          </div>
          <p className="text-sm font-bold text-slate-400 flex items-center gap-2 ml-14">
            <ShieldAlert className="w-5 h-5 text-primary/50" />
            Manage your account and preferences
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button 
            onClick={handleSaveProfile} 
            disabled={saving}
            className="h-16 px-10 rounded-2xl bg-primary text-white font-black text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
          >
            {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 w-5 h-5" />}
            {t.saveChanges}
          </Button>
        </div>
      </div>

      <Card className="rounded-[3.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 p-8 lg:p-16 space-y-16">
        <section className="space-y-8">
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-4">
              <User className="w-8 h-8 text-primary" />
              {t.profileSettings}
            </h3>
            <p className="text-sm font-bold text-slate-400 ml-12">Update your public farmer profile</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 ml-0 lg:ml-12">
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">{t.farmerName}</Label>
              <div className="relative">
                <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <Input 
                  value={profile.name} 
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  className="h-16 pl-14 rounded-2xl font-bold bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 text-lg"
                />
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">{t.mobileNumber}</Label>
              <div className="relative">
                <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <Input 
                  value={profile.phone} 
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  className="h-16 pl-14 rounded-2xl font-bold bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 text-lg"
                />
              </div>
            </div>
            <div className="space-y-3 md:col-span-2">
              <Label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">{t.location}</Label>
              <div className="relative">
                <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <Input 
                  value={profile.location} 
                  onChange={(e) => setProfile({...profile, location: e.target.value})}
                  className="h-16 pl-14 rounded-2xl font-bold bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary/20 text-lg"
                />
              </div>
            </div>
          </div>
        </section>

        <Separator className="bg-slate-100 dark:bg-slate-800" />

        <section className="space-y-8">
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-4">
              <Bell className="w-8 h-8 text-primary" />
              {t.notifications}
            </h3>
            <p className="text-sm font-bold text-slate-400 ml-12">Control how we alert you about your farm</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ml-0 lg:ml-12">
            {[
              { id: "weather", label: t.weatherAlerts, desc: "Frost, storm, and humidity warnings" },
              { id: "disease", label: t.diseaseAlerts, desc: "Outbreak alerts in your local area" },
              { id: "schemes", label: t.schemeUpdates, desc: "New government subsidy launches" }
            ].map((item) => (
              <div key={item.id} className="flex items-center justify-between p-8 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                <div>
                  <Label className="font-black text-slate-800 dark:text-white text-xl">{item.label}</Label>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{item.desc}</p>
                </div>
                <Switch 
                  checked={(notifs as any)[item.id]} 
                  onCheckedChange={(checked) => setNotifs({...notifs, [item.id]: checked})} 
                  className="scale-150"
                />
              </div>
            ))}
          </div>
        </section>

        <Separator className="bg-slate-100 dark:bg-slate-800" />

        <section className="space-y-8">
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-4">
              <ShieldAlert className="w-8 h-8 text-primary" />
              {t.accountManagement}
            </h3>
            <p className="text-sm font-bold text-slate-400 ml-12">Security and session controls</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 ml-0 lg:ml-12">
            <div className="space-y-6">
              <h4 className="text-xl font-black text-slate-800 dark:text-white mb-4">Security & Privacy</h4>
              <div className="space-y-3">
                <Button variant="outline" className="w-full h-16 rounded-2xl border-2 font-black justify-between dark:text-white px-8">
                  <div className="flex items-center gap-4">
                    <Smartphone className="w-5 h-5 text-primary" />
                    {t.changeMobile}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </Button>
              </div>
              
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border-2 border-dashed border-primary/20">
                <div className="flex items-start gap-4">
                  <Database className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <p className="font-black text-lg dark:text-white">{t.dataPrivacy}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed font-bold">
                      {t.exportDataDesc}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={handleExportData}
                  disabled={exporting}
                  className="w-full mt-6 h-14 rounded-2xl bg-white dark:bg-slate-800 text-primary font-black shadow-sm"
                >
                  {exporting ? <Loader2 className="animate-spin mr-2" /> : <Download className="w-4 h-4 mr-2" />}
                  {t.downloadCSV}
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-xl font-black text-slate-800 dark:text-white mb-4">Session Control</h4>
              <div className="space-y-4">
                <Button 
                  onClick={handleLogout}
                  className="w-full h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-200 font-black text-lg"
                >
                  <LogOut className="w-5 h-5 mr-3" /> {t.logout}
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="w-full h-16 rounded-2xl text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 font-black text-lg">
                      <Trash2 className="w-5 h-5 mr-3" /> {t.deleteAccount}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-[3rem] p-10 border-none shadow-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-3xl font-black tracking-tight">{t.deleteConfirmTitle}</AlertDialogTitle>
                      <AlertDialogDescription className="text-base font-bold text-slate-500 mt-4 leading-relaxed">
                        {t.deleteConfirmDesc}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-10 gap-4">
                      <AlertDialogCancel className="h-16 rounded-2xl font-black border-2 px-8">{t.cancel}</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteAccount} className="h-16 rounded-2xl bg-destructive hover:bg-destructive/90 font-black px-8">
                        {t.confirmDelete}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </section>
      </Card>
    </div>
  );
}
