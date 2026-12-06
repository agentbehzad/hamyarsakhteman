"use client";

import Image from "next/image";
import { useState } from "react";
import { HardHat } from "lucide-react";
import {
  Breadcrumbs, JsonLd, breadcrumbJsonLd, Spinner, EmptyState, SectionHeading,
} from "@/components/site/shared";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ProjectCard } from "@/components/site/cards";
import { useFetch } from "@/components/site/use-fetch";
import { formatJalali } from "@/lib/jalali";
import Link from "@/lib/router";
import type { ProjectData } from "@/lib/types";

export function ProjectsList() {
  const { data, loading } = useFetch<{ items: ProjectData[] }>("/api/projects");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "نمونه‌کارها" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "نمونه‌کارها" }])} />
      <header className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">نمونه‌کارهای متخصصان</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">
          کیفیت واقعی اجرا را با تصاویر قبل و بعد ببینید. هر نمونه‌کار به پروفایل متخصص اجراکننده متصل است.
        </p>
      </header>
      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <EmptyState title="هنوز نمونه‌کاری ثبت نشده است" />
      )}
    </div>
  );
}

export function ProjectDetail({ id }: { id: string }) {
  const { data, loading } = useFetch<{ items: ProjectData[] }>("/api/projects");
  const [zoomed, setZoomed] = useState<"before" | "after" | null>(null);

  if (loading) return <Spinner />;
  const project = data?.items.find((p) => p.id === id);
  if (!project) return <EmptyState title="نمونه‌کار یافت نشد" />;

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: "نمونه‌کارها", href: "/projects" },
    { label: project.title },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-2xl font-bold md:text-3xl">{project.title}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <Link href={`/pros/${project.proSlug}`} className="font-medium text-primary hover:underline">
          اجرا: {project.proTitle}
        </Link>
        <span>{project.categoryName}</span>
        <span>{project.cityName}</span>
        <span>{formatJalali(project.createdAt, "d MMMM yyyy")}</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <figure className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <button type="button" aria-label="بزرگ‌نمایی تصویر قبل از اجرا" className="relative block aspect-[4/3] w-full bg-muted cursor-zoom-in" onClick={() => setZoomed("before")}>
            {project.beforeImage && (
              <Image src={project.beforeImage} alt={`${project.title} — قبل از اجرا در ${project.cityName}`} fill sizes="(max-width: 640px) 100vw, 480px" className="object-cover" />
            )}
            <span className="absolute top-3 start-3 rounded-lg bg-black/60 px-3 py-1 text-sm font-bold text-white">قبل</span>
          </button>
          <figcaption className="p-3 text-center text-sm text-muted-foreground">وضعیت قبل از اجرا</figcaption>
        </figure>
        <figure className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <button type="button" aria-label="بزرگ‌نمایی تصویر نتیجه اجرا" className="relative block aspect-[4/3] w-full bg-muted cursor-zoom-in" onClick={() => setZoomed("after")}>
            {project.afterImage && (
              <Image src={project.afterImage} alt={`${project.title} — بعد از اجرا در ${project.cityName}`} fill sizes="(max-width: 640px) 100vw, 480px" className="object-cover" />
            )}
            <span className="absolute top-3 end-3 rounded-lg bg-emerald-700/80 px-3 py-1 text-sm font-bold text-white">بعد</span>
          </button>
          <figcaption className="p-3 text-center text-sm text-muted-foreground">نتیجه نهایی اجرا</figcaption>
        </figure>
      </div>

      <section className="mt-6 rounded-xl border bg-card p-6">
        <h2 className="text-lg font-bold">شرح پروژه</h2>
        <p className="mt-3 leading-8 text-foreground/90">{project.description}</p>
      </section>

      <div className="mt-8 rounded-xl bg-secondary p-6 text-center">
        <p className="font-bold text-secondary-foreground">از کیفیت کار راضی بودید؟ خودتان هم سفارش دهید.</p>
        <a
          href={`#/request?pro=${project.proSlug}`}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
        >
          <HardHat className="h-4 w-4" aria-hidden />
          درخواست تماس با {project.proTitle}
        </a>
      </div>

      {/* Zoom dialog — standard Radix Dialog: Escape close, focus trap, scroll lock */}
      <Dialog open={zoomed !== null} onOpenChange={(o) => !o && setZoomed(null)}>
        <DialogContent
          overlayClassName="bg-black/80"
          showCloseButton={false}
          className="p-0 bg-transparent border-0 shadow-none sm:max-w-4xl"
        >
          <DialogTitle className="sr-only">مشاهده تصویر در اندازه کامل</DialogTitle>
          <DialogDescription className="sr-only">برای بستن کلید Escape را بزنید.</DialogDescription>
          <div className="relative h-[80vh] w-full">
            {zoomed && (
              <Image
                src={zoomed === "before" ? project.beforeImage! : project.afterImage!}
                alt={zoomed === "before" ? `${project.title} — قبل` : `${project.title} — بعد`}
                fill
                sizes="90vw"
                className="object-contain"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
