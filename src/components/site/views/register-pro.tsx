"use client";

import { useState } from "react";
import { HardHat, PartyPopper } from "lucide-react";
import Link, { navigate } from "@/lib/router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { CategoryCascader, CategoryPathSummary } from "@/components/site/category-cascader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function RegisterProView() {
  const { login } = useAuth();
  const { data: bootstrap } = useBootstrap();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    title: "",
    type: "service",
    categorySlug: "",
    citySlug: "takab",
    address: "",
    bio: "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ token: string }>("/api/register-pro", form);
      await login(res.token);
      setDone(true);
      toast.success("ثبت‌نام با موفقیت انجام شد");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ثبت‌نام");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-600">
            <PartyPopper className="h-7 w-7" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-bold">ثبت‌نام شما کامل شد!</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            پروفایل شما ساخته شده اما تا زمان <strong>تأیید ادمین</strong> در سایت عمومی نمایش داده نمی‌شود.
            برای تسریع تأیید، مدارک (جواز کسب و کارت ملی) را آماده کنید؛ همکاران ما با شما تماس می‌گیرند.
          </p>
          <div className="mt-6 rounded-xl bg-secondary p-4 text-start text-sm leading-7 text-secondary-foreground">
            <p className="font-bold">قدم‌های بعدی:</p>
            <p>۱. پروفایل کسب‌وکارتان را کامل کنید (بیو، آدرس، شماره واتساپ).</p>
            <p>۲. نمونه‌کار با تصاویر قبل و بعد اضافه کنید تا نرخ تبدیل تماس بالاتر برود.</p>
            <p>۳. درخواست‌های جدید در پنل متخصص با کد پیگیری نمایش داده می‌شوند.</p>
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={() => navigate("/dashboard/pro/profile")}
            >
              تکمیل پروفایل کسب‌وکار
            </Button>
            <Button variant="outline" onClick={() => navigate("/dashboard/pro/leads")}>
              مشاهده پنل متخصص
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <HardHat className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-bold">ثبت‌نام متخصصان و فروشندگان</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          بدون هزینه ثبت‌نام. کمیسیون فقط پس از هر سفارش موفق، طبق جدول {" "}
          <Link href="/pricing" className="text-primary hover:underline">شفاف تعرفه‌ها</Link>.
        </p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border bg-card p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rp-name" className="mb-1.5 block text-sm font-medium">نام و نام خانوادگی <span className="text-destructive">*</span></label>
            <Input id="rp-name" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="مثال: کریم دلیری" required />
          </div>
          <div>
            <label htmlFor="rp-email" className="mb-1.5 block text-sm font-medium">ایمیل (برای ورود) <span className="text-destructive">*</span></label>
            <Input id="rp-email" type="email" dir="ltr" className="text-left" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" required />
          </div>
        </div>
        <div>
          <label htmlFor="rp-phone" className="mb-1.5 block text-sm font-medium">شماره موبایل <span className="text-destructive">*</span></label>
          <Input id="rp-phone" type="tel" inputMode="numeric" dir="ltr" className="text-left ltr-digits" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="09121234567" required />
        </div>
        <div>
          <label htmlFor="rp-title" className="mb-1.5 block text-sm font-medium">نام کسب‌وکار <span className="text-destructive">*</span></label>
          <Input id="rp-title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="مثال: بازسازی‌سازان تکاب" required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="rp-type">نوع فعالیت</label>
          <Select value={form.type} onValueChange={(v) => { set("type", v); set("categorySlug", ""); }}>
            <SelectTrigger id="rp-type" className="w-full sm:w-64"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="service">خدمات</SelectItem>
              <SelectItem value="material">مصالح</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <div className="mb-1.5 text-sm font-medium">
            دسته‌بندی ۵ سطحی <span className="text-destructive">*</span>
            <span className="ms-2 text-xs font-normal text-muted-foreground">دقیقاً در «تخصص» خودتان ثبت‌نام کنید</span>
          </div>
          <CategoryCascader
            idPrefix="rp"
            type={form.type as "service" | "material"}
            value={form.categorySlug}
            onChange={(slug) => set("categorySlug", slug)}
          />
          <div className="mt-2">
            <CategoryPathSummary slug={form.categorySlug} />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="rp-city">شهر</label>
          <Select value={form.citySlug} onValueChange={(v) => set("citySlug", v)}>
            <SelectTrigger id="rp-city" className="w-full sm:w-64"><SelectValue /></SelectTrigger>
            <SelectContent>
              {bootstrap.cities.map((c) => (
                <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label htmlFor="rp-address" className="mb-1.5 block text-sm font-medium">آدرس</label>
          <Input id="rp-address" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="تکاب، خیابان ..." />
        </div>
        <div>
          <label htmlFor="rp-bio" className="mb-1.5 block text-sm font-medium">معرفی کوتاه کسب‌وکار</label>
          <Textarea id="rp-bio" value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} placeholder="سابقه، تخصص‌ها و مناطق تحت خدمت خود را بنویسید..." />
        </div>
        <Button type="submit" disabled={loading} className="w-full bg-accent py-3 font-bold text-accent-foreground hover:bg-accent/90">
          {loading ? "در حال ثبت..." : "ثبت‌نام و ورود به پنل متخصص"}
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          با ثبت‌نام می‌پذیرید که پروفایل شما پس از بررسی مدارک توسط ادمین منتشر شود.
          حساب کاربری دارید؟{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">وارد شوید</Link>
        </p>
      </form>
    </div>
  );
}
