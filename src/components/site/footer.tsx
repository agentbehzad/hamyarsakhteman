"use client";

import { useMemo } from "react";
import {
  Phone, Mail, MapPin, Instagram, Send, MessageCircle,
  ShieldCheck, Star, HandCoins,
} from "lucide-react";
import Link from "@/lib/router";
import { useBootstrap } from "./bootstrap-context";
import { buildCategoryIndex, categoryHref, type CategoryIndex } from "@/lib/taxonomy";
import { toFa } from "@/lib/format";
import { TarazPlate } from "./shared";

export function Footer() {
  const { data } = useBootstrap();
  const cities = data.cities.slice(0, 5);

  const { serviceIdx, materialIdx } = useMemo(() => {
    if (!data.categories.length) {
      return { serviceIdx: null as CategoryIndex | null, materialIdx: null as CategoryIndex | null };
    }
    return {
      serviceIdx: buildCategoryIndex(data.categories.filter((c) => c.type === "service")),
      materialIdx: buildCategoryIndex(data.categories.filter((c) => c.type === "material")),
    };
  }, [data.categories]);

  return (
    <footer className="mt-auto bg-brand-deep text-slate-200">
      {/* Accent bar */}
      <div className="h-1 bg-gradient-to-l from-accent via-accent/60 to-transparent" aria-hidden />

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary">
                <TarazPlate className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-lg font-extrabold leading-6 text-white">همیارساختمان</span>
                <span className="mt-1 block text-xs font-medium text-amber-300">ساختن، با همیار مطمئن</span>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-7 text-slate-300">
              دایرکتوری خدمات ساختمانی و مصالح در تکاب و استان آذربایجان غربی؛ ساختن، با همیار مطمئن.
            </p>
            {/* Trust chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-300" aria-hidden />
                تأیید مدارک
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
                <Star className="h-3.5 w-3.5 text-amber-300" aria-hidden />
                نظرات واقعی
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
                <HandCoins className="h-3.5 w-3.5 text-amber-300" aria-hidden />
                کمیسیون شفاف
              </span>
            </div>
            {/* Social */}
            <div className="mt-5 flex items-center gap-2">
              <a href="#" aria-label="اینستاگرام همیارساختمان" className="rounded-lg bg-white/8 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white">
                <Instagram className="h-4 w-4" aria-hidden />
              </a>
              <a href="#" aria-label="تلگرام همیارساختمان" className="rounded-lg bg-white/8 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white">
                <Send className="h-4 w-4" aria-hidden />
              </a>
              <a href="#" aria-label="واتساپ همیارساختمان" className="rounded-lg bg-white/8 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white">
                <MessageCircle className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {/* Services — sectors + branches (5-level taxonomy) */}
          <nav aria-label="بخش‌های خدمت">
            <h3 className="mb-3 text-sm font-bold text-white">خدمات ساختمانی</h3>
            <ul className="space-y-3">
              {serviceIdx && serviceIdx.roots.map((r) => (
                <li key={r.id}>
                  <Link href={categoryHref(r, { idx: serviceIdx })} className="text-sm font-bold text-white transition-colors hover:text-amber-300">
                    {r.name}
                  </Link>
                  <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    {(serviceIdx.childrenOf.get(r.id) ?? []).slice(0, 4).map((ch) => (
                      <li key={ch.id}>
                        <Link href={categoryHref(ch, { idx: serviceIdx })} className="text-xs text-slate-400 transition-colors hover:text-white">
                          {ch.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>

          {/* Materials + cities */}
          <nav aria-label="مصالح و شهرها">
            <h3 className="mb-3 text-sm font-bold text-white">مصالح ساختمانی</h3>
            <Link
              href="/market"
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-mat-primary px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-mat-strong"
            >
              ورود به بازار مصالح
            </Link>
            <ul className="space-y-3">
              {materialIdx && materialIdx.roots.map((r) => (
                <li key={r.id}>
                  <Link href={categoryHref(r, { idx: materialIdx })} className="text-sm font-bold text-white transition-colors hover:text-amber-300">
                    {r.name}
                  </Link>
                  <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                    {(materialIdx.childrenOf.get(r.id) ?? []).slice(0, 4).map((ch) => (
                      <li key={ch.id}>
                        <Link href={categoryHref(ch, { idx: materialIdx })} className="text-xs text-slate-400 transition-colors hover:text-white">
                          {ch.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <h3 className="mb-2 mt-5 text-sm font-bold text-white">شهرها</h3>
            <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
              {cities.map((city) => (
                <li key={city.id}>
                  <Link href={`/pros?city=${city.slug}`} className="text-sm text-slate-300 transition-colors hover:text-white">
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="md:col-span-2 lg:col-span-1">
            <h3 className="mb-3 text-sm font-bold text-white">تماس با ما</h3>
            <ul className="space-y-3 text-sm">
              {data.settings?.site_phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
                  <a href={`tel:${data.settings.site_phone}`} dir="ltr" className="transition-colors hover:text-white">
                    {toFa(data.settings.site_phone)}
                  </a>
                </li>
              )}
              {data.settings?.site_email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
                  <a href={`mailto:${data.settings.site_email}`} dir="ltr" className="transition-colors hover:text-white">
                    {data.settings.site_email}
                  </a>
                </li>
              )}
              {data.settings?.site_address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-400" aria-hidden />
                  <span className="leading-6">{data.settings.site_address}</span>
                </li>
              )}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              <Link href="/calculators" className="text-slate-400 transition-colors hover:text-white">ماشین‌حساب‌های ساختمانی</Link>
              <Link href="/estimator" className="text-slate-400 transition-colors hover:text-white">برآورد هزینه ساخت</Link>
              <Link href="/about" className="text-slate-400 transition-colors hover:text-white">درباره ما</Link>
              <Link href="/contact" className="text-slate-400 transition-colors hover:text-white">تماس با ما</Link>
            </div>
            {/* Pro CTA card */}
            <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs leading-6 text-slate-300">
                متخصص ساختمانی هستید؟ پروفایل تأییدشده بسازید.
              </p>
              <Link
                href="/register-pro"
                className="mt-2 inline-flex w-full justify-center rounded-lg bg-accent px-4 py-2 text-xs font-extrabold text-accent-foreground transition-colors hover:bg-accent/90"
              >
                ثبت‌نام رایگان متخصص
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400">
          <span>© {toFa(1404)} همیارساختمان — همه حقوق محفوظ است.</span>
          <span>ساخته‌شده با عشق برای صنعت ساختمان تکاب</span>
        </div>
      </div>
    </footer>
  );
}
