"use client";

import Image from "next/image";
import { ArrowLeft, Eye, BadgeCheck, Sparkles } from "lucide-react";
import Link from "@/lib/router";
import { toFa, faDate } from "@/lib/format";
import { categoryHref, levelLabel, type CategoryIndex } from "@/lib/taxonomy";
import { Card } from "@/components/ui/card";
import { StarRating, VerifiedBadge, CityChip, CategoryIcon, LEVEL_CHIP, LEVEL_LABELS_FA } from "./shared";
import type { ProCardData, PostCardData, ProjectData, PublicCategory } from "@/lib/types";

// ---------------------------------------------------------------- ProCard
export function ProCard({ pro }: { pro: ProCardData }) {
  const isProPlan = pro.plan === "pro";
  return (
    <article className="group card-lift relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft hover:shadow-soft-lg hover:border-primary/30">
      {/* plan ribbon */}
      {isProPlan && (
        <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground shadow-sm">
          <Sparkles className="h-3 w-3" aria-hidden />
          ویژه
        </span>
      )}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-primary/15 text-lg font-extrabold text-primary shadow-sm">
            {pro.title.charAt(0)}
          </span>
          <div className="flex min-w-0 flex-col items-end gap-1.5">
            {pro.verified && <VerifiedBadge compact />}
          </div>
        </div>
        <h3 className="mt-3 font-bold text-foreground group-hover:text-primary transition-colors">
          <Link href={`/pros/${pro.slug}`}>{pro.title}</Link>
        </h3>
        <div className="mt-1.5">
          <StarRating rating={pro.ratingAvg} count={pro.ratingCount} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
            {pro.categoryName}
          </span>
          <CityChip city={pro.cityName} />
        </div>
        {pro.bio && <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{pro.bio}</p>}
      </div>
      <div className="mt-auto flex items-center gap-2 border-t bg-muted/40 p-3">
        <Link
          href={`/request?pro=${pro.slug}`}
          className="inline-flex flex-1 items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground shadow-cta transition-colors hover:bg-primary/90"
        >
          درخواست تماس
        </Link>
        <Link
          href={`/pros/${pro.slug}`}
          className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          پروفایل
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- CategoryCard
export function CategoryCard({
  cat, count, basePath, idx, citySlug, childCount,
}: {
  cat: PublicCategory;
  count?: number;
  basePath: "/services" | "/materials";
  idx?: CategoryIndex;
  citySlug?: string | null;
  childCount?: number;
}) {
  const href = idx ? categoryHref(cat, { idx, city: citySlug ?? null }) : `${basePath}/${cat.slug}`;
  const hasChildren = !!childCount && childCount > 0;
  return (
    <Link
      href={href}
      className="group card-lift relative flex flex-col items-start rounded-2xl border bg-card p-5 shadow-soft hover:shadow-soft-lg hover:border-primary/30"
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground">
          <CategoryIcon icon={cat.icon} className="h-6 w-6" />
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${LEVEL_CHIP[cat.level] ?? "bg-muted"}`}>
          {LEVEL_LABELS_FA[cat.level] || `سطح ${toFa(cat.level)}`}
        </span>
      </div>
      <h3 className="mt-3 font-bold text-foreground group-hover:text-primary transition-colors">{cat.name}</h3>
      {cat.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{cat.description}</p>}
      <span className="mt-3 flex w-full items-center justify-between border-t pt-2.5 text-xs font-medium">
        <span className="text-primary">
          {hasChildren
            ? `${toFa(childCount!)} زیرمجموعه`
            : count !== undefined && count > 0
              ? `${toFa(count)} متخصص تأییدشده`
              : "در حال تکمیل"}
        </span>
        <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" aria-hidden />
      </span>
    </Link>
  );
}

// ---------------------------------------------------------------- PostCard
export function PostCard({ post }: { post: PostCardData }) {
  return (
    <article className="group card-lift flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft hover:shadow-soft-lg">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-video overflow-hidden bg-muted">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-dots" aria-hidden />
        )}
        <span className="absolute bottom-2 start-2 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-white backdrop-blur">
          {post.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold leading-7 text-foreground">
          <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
        <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>{faDate(post.publishedAt)}</span>
          <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1 font-bold text-primary transition-colors hover:text-primary/80">
            ادامه مطلب
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- ProjectCard
export function ProjectCard({ project }: { project: ProjectData }) {
  return (
    <article className="group card-lift flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft hover:shadow-soft-lg">
      <div className="grid grid-cols-2 gap-px bg-border">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {project.beforeImage && (
            <Image src={project.beforeImage} alt={`${project.title} — قبل از بازسازی در ${project.cityName}`} fill sizes="(max-width: 768px) 50vw, 300px" className="object-cover" />
          )}
          <span className="absolute bottom-2 start-2 rounded-md bg-black/65 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">قبل</span>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {project.afterImage && (
            <Image src={project.afterImage} alt={`${project.title} — بعد از بازسازی در ${project.cityName}`} fill sizes="(max-width: 768px) 50vw, 300px" className="object-cover" />
          )}
          <span className="absolute bottom-2 end-2 rounded-md bg-emerald-700/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">بعد</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold leading-7 text-foreground">
          <Link href={`/projects/${project.id}`} className="hover:text-primary transition-colors">
            {project.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">{project.description}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
          <Link href={`/pros/${project.proSlug}`} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            {project.proTitle}
          </Link>
          <span className="inline-flex items-center gap-1">
            {project.categoryName} · {project.cityName}
          </span>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- StatCard (dashboards)
export function StatCard({ title, value, icon, hint }: { title: string; value: string; icon?: React.ReactNode; hint?: string }) {
  return (
    <Card className="gap-0 rounded-2xl p-4 py-0 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{title}</span>
        {icon && <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-primary">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-extrabold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}

// ---------------------------------------------------------------- ViewCount
export function ViewCountChip({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Eye className="h-3.5 w-3.5" aria-hidden />
      {toFa(count)} بازدید
    </span>
  );
}
