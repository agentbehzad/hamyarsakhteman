"use client";

import { useState } from "react";
import { HardHat, MailCheck, KeyRound, ArrowLeft } from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { toFa } from "@/lib/format";

export default function LoginView() {
  const { login } = useAuth();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestCode = async (e?: React.FormEvent, overrideEmail?: string) => {
    e?.preventDefault();
    const target = overrideEmail ?? email;
    setLoading(true);
    try {
      const res = await api.post<{ ok: boolean; code: string; demo: boolean }>("/api/auth", {
        action: "request-code",
        email: target,
      });
      setDemoCode(res.code);
      setStep("code");
      toast.success("کد تأیید ایجاد شد");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ token: string }>("/api/auth", {
        action: "verify",
        email,
        code,
      });
      const profile = await login(res.token);
      toast.success(`خوش آمدید${profile.fullName ? `، ${profile.fullName}` : ""}!`);
      // redirect by role
      if (profile.role === "admin") window.location.hash = "#/admin";
      else if (profile.role === "pro") window.location.hash = "#/dashboard/pro";
      else window.location.hash = "#/dashboard";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ورود");
    } finally {
      setLoading(false);
    }
  };

  const applyDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    requestCode(undefined, demoEmail);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border bg-card p-8 shadow-sm">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HardHat className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-bold">ورود / ثبت‌نام</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            با ایمیل وارد شوید؛ حساب جدید به‌صورت خودکار ساخته می‌شود.
          </p>
        </div>

        {step === "email" ? (
          <form onSubmit={requestCode} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium">ایمیل</label>
              <Input
                id="login-email"
                type="email"
                dir="ltr"
                className="text-left"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-primary py-3 font-bold hover:bg-primary/90">
              <MailCheck className="h-4 w-4" aria-hidden />
              {loading ? "در حال ارسال..." : "ارسال کد تأیید"}
            </Button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 space-y-4">
            {demoCode && (
              <div className="rounded-xl border border-dashed border-amber-400 bg-amber-50 p-4 text-center">
                <p className="text-xs text-amber-700">
                  حالت نمایشی: در نسخه تولیدی، کد با ایمیل ارسال می‌شود. کد آزمایشی شما:
                </p>
                <p className="mt-1 text-2xl font-bold tracking-widest text-amber-900" dir="ltr">
                  {toFa(demoCode)}
                </p>
              </div>
            )}
            <div>
              <label htmlFor="login-code" className="mb-1.5 block text-sm font-medium">کد تأیید ۶ رقمی</label>
              <Input
                id="login-code"
                inputMode="numeric"
                dir="ltr"
                className="text-center text-lg tracking-widest"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                required
              />
            </div>
            <Button type="submit" disabled={loading || code.length !== 6} className="w-full bg-primary py-3 font-bold hover:bg-primary/90">
              <KeyRound className="h-4 w-4" aria-hidden />
              {loading ? "در حال بررسی..." : "ورود"}
            </Button>
            <button
              type="button"
              onClick={() => { setStep("email"); setCode(""); setDemoCode(null); }}
              className="flex w-full items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5 rotate-180" aria-hidden />
              تغییر ایمیل
            </button>
          </form>
        )}

        <div className="mt-6 border-t pt-5">
          <p className="mb-2 text-xs font-bold text-muted-foreground">حساب‌های نمایشی برای تست سریع:</p>
          <div className="grid gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                onClick={() => applyDemo(a.email)}
                className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted"
              >
                <span className="font-medium">{a.label}</span>
                <span dir="ltr" className="text-xs text-muted-foreground">{a.email}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            متخصص هستید؟{" "}
            <Link href="/register-pro" className="font-medium text-primary hover:underline">
              ثبت‌نام متخصصان
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
