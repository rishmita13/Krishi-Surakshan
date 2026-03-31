
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Phone, ChevronLeft, User } from "lucide-react";

function LoginContent() {
  const { t } = useLanguage();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [farmerName, setFarmerName] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!farmerName.trim() || !phoneNumber.trim()) return;
      // Save name and phone for the profile
      localStorage.setItem("farmerName", farmerName.trim());
      localStorage.setItem("farmerPhone", phoneNumber.trim());
      setStep(2);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30 flex flex-col items-center p-6">
      <div className="w-full max-w-md flex flex-col gap-8">
        <header className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/")} className="rounded-full">
            <ChevronLeft />
          </Button>
          <h1 className="text-2xl font-bold">{t.login}</h1>
        </header>

        <Card className="p-8 rounded-[2.5rem] bg-white shadow-xl border-none">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Phone className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-xl font-bold">Welcome Back</h2>
            <p className="text-muted-foreground">
              {step === 1 
                ? "Enter your details to continue" 
                : "Enter the 4-digit code sent to your phone"}
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            {step === 1 ? (
              <div className="space-y-4">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input 
                    type="text" 
                    placeholder="Your Name" 
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    className="pl-12 h-14 text-lg rounded-2xl border-2 focus-visible:ring-primary font-bold"
                    required
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">+91</span>
                  <Input 
                    type="tel" 
                    placeholder="Phone Number" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="pl-14 h-14 text-lg rounded-2xl border-2 focus-visible:ring-primary font-bold"
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="flex justify-between gap-2">
                {[1, 2, 3, 4].map(i => (
                  <Input key={i} type="text" maxLength={1} className="w-14 h-14 text-center text-2xl font-bold rounded-xl border-2 focus-visible:ring-primary" required />
                ))}
              </div>
            )}

            <Button size="lg" className="h-14 rounded-2xl text-lg font-bold big-button-shadow bg-primary">
              {step === 1 ? "Send OTP" : "Verify & Login"}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => {
              localStorage.setItem("farmerName", "Farmer Rajesh");
              localStorage.setItem("farmerPhone", "9876543210");
              router.push("/dashboard");
            }} 
            className="h-14 rounded-2xl w-full border-2 font-bold flex items-center gap-2"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.43-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {t.googleLogin}
          </Button>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <LanguageProvider>
      <LoginContent />
    </LanguageProvider>
  );
}
