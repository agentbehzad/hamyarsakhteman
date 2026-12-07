"use client";

import Image from "next/image";
import { marked } from "marked";
import {
  Breadcrumbs, JsonLd, breadcrumbJsonLd, Spinner, EmptyState, SectionHeading,
} from "@/components/site/shared";
import { PostCard } from "@/components/site/cards";
import { useFetch } from "@/components/site/use-fetch";
import { formatJalali } from "@/lib/jalali";
import Link, { useRoute } from "@/lib/router";
import type { PostCardData } from "@/lib/types";

type FullPost = PostCardData & {
  content: string;
  keywords: string[];
  seoTitle: string | null;
  seoDescription: string | null;
};

export function BlogList() {
  // Wave 2 t2: ?q deep-link filter — palette "see all in blog" and manual
  // links land here; the term is shown with a clear affordance.
  const route = useRoute();
  const q = route.query.get("q")?.trim() ?? "";
  const { data, loading } = useFetch<{ items: PostCardData[] }>(
    q ? `/api/posts?q=${encodeURIComponent(q)}` : "/api/posts",
  );
  const categories = Array.from(new Set(data?.items.map((p) => p.category) ?? []));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "بلاگ" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "بلاگ" }])} />
      <header className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">بلاگ همیارساختمان</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">
          راهنماها، هزینه‌ها و قوانین ساختمانی به زبان ساده؛ برای تصمیم‌های مطمئن‌تر.
        </p>
      </header>

      {q && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border bg-secondary px-4 py-3">
          <p className="text-sm text-secondary-foreground">
            نتایج جستجو برای <strong>«{q}»</strong>
          </p>
          <Link
            href="/blog"
            className="shrink-0 rounded-lg border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
            ariaLabel="پاک کردن جستجو"
          >
            پاک کردن
          </Link>
        </div>
      )}

      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c}
              href={`/blog/category/${encodeURIComponent(c)}`}
              className="rounded-full border bg-card px-4 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
            >
              {c}
            </Link>
          ))}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={q ? "نتیجه‌ای برای این جستجو یافت نشد" : "هنوز مقاله‌ای منتشر نشده است"}
          description={q ? "عبارت کوتاه‌تری را امتحان کنید یا از پالت جستجو (Ctrl+K) عبارت دیگری بجویید." : undefined}
        />
      )}
    </div>
  );
}

export function BlogCategoryView({ category }: { category: string }) {
  const decoded = decodeURIComponent(category);
  const { data, loading } = useFetch<{ items: PostCardData[] }>("/api/posts");
  const items = data?.items.filter((p) => p.category === decoded) ?? [];

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: "بلاگ", href: "/blog" },
    { label: decoded },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">مقالات دسته «{decoded}»</h1>
      </header>
      {loading ? (
        <Spinner />
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState title="مقاله‌ای در این دسته نیست" />
      )}
    </div>
  );
}

export function BlogPost({ slug }: { slug: string }) {
  const { data, loading, error } = useFetch<{ post: FullPost }>(`/api/posts?slug=${slug}`);
  const { data: all } = useFetch<{ items: PostCardData[] }>("/api/posts");

  if (loading) return <Spinner />;
  if (error || !data?.post) return <EmptyState title="مقاله یافت نشد" description="ممکن است حذف یا غیرمنتشر شده باشد." />;
  const post = data.post;

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: "بلاگ", href: "/blog" },
    { label: post.category, href: `/blog/category/${encodeURIComponent(post.category)}` },
    { label: post.title },
  ];

  const html = marked.parse(post.content, { async: false });

  // Internal linking: pick up to 2 categories to link to service pages
  const related = all?.items.filter((p) => p.slug !== post.slug).slice(0, 3) ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.seoDescription || post.excerpt,
            inLanguage: "fa-IR",
            datePublished: post.publishedAt,
            author: { "@type": "Organization", name: "همیارساختمان" },
            publisher: { "@type": "Organization", name: "همیارساختمان" },
            keywords: post.keywords.join(", "),
          },
        ]}
      />
      <Breadcrumbs items={crumbs} />

      <article>
        <header>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
            {post.category}
          </span>
          <h1 className="mt-3 text-2xl font-bold leading-relaxed md:text-3xl">{post.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>انتشار: {formatJalali(post.publishedAt, "d MMMM yyyy")}</span>
            <span>نویسنده: تیم همیارساختمان</span>
          </div>
        </header>

        {post.coverImage && (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-xl border bg-muted">
            <Image
              src={post.coverImage}
              alt={`${post.title} — همیارساختمان`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
            />
          </div>
        )}

        <p className="mt-6 rounded-xl bg-secondary p-4 text-sm leading-8 text-secondary-foreground">{post.excerpt}</p>

        <div className="article-content mt-6" dangerouslySetInnerHTML={{ __html: html }} />

        {post.keywords.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {post.keywords.map((k) => (
              <span key={k} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                #{k}
              </span>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="مقالات مرتبط" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 rounded-xl bg-primary p-6 text-center text-primary-foreground">
        <p className="font-bold">برای پروژه ساختمانی‌تان متخصص تأییدشده می‌خواهید؟</p>
        <a href="#/request" className="mt-3 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-accent-foreground">
          ثبت درخواست تماس رایگان
        </a>
      </div>
    </div>
  );
}
