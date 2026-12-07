"use client";

import { DirectionProvider } from "@radix-ui/react-direction";
import { useRoute } from "@/lib/router";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { BootstrapProvider } from "@/components/site/bootstrap-context";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Spinner } from "@/components/site/shared";
import HomeView from "./site/views/home";
import { ServicesHub, CategoryTreePage } from "./site/views/services";
import ProsList from "./site/views/pros";
import ProProfile from "./site/views/pro-profile";
import { ProjectsList, ProjectDetail } from "./site/views/projects";
import { BlogList, BlogPost, BlogCategoryView } from "./site/views/blog";
import { AboutView, ContactView, PricingView, RequestView } from "./site/views/static";
import CalculatorsView from "./site/views/calculators";
import EstimatorView from "./site/views/estimator";
import RegisterProView from "./site/views/register-pro";
import LoginView from "./site/views/login";
import { MarketView, MarketProductView } from "./site/views/market";
import { CartView } from "./site/views/cart";
import UserDashboard from "./site/views/dashboard-user";
import ProDashboard from "./site/views/dashboard-pro";
import AdminPanel from "./site/views/admin";
import DesignSystemView from "./site/views/design-system";
import { CommandPalette } from "./site/command-palette";
import { HardHat } from "lucide-react";

function NotFoundView() {
  return (
    <div className="container mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
        <HardHat className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-bold">صفحه پیدا نشد</h1>
      <p className="mt-2 text-muted-foreground">آدرس واردشده در همیارساختمان وجود ندارد یا جابه‌جا شده است.</p>
    </div>
  );
}

function Router() {
  const route = useRoute();
  const { profile, loading } = useAuth();
  const seg = route.segments;

  // Auth-guarded areas wait for session hydration
  const needsAuth =
    (seg[0] === "dashboard" || seg[0] === "admin") && !loading && !profile;

  let view: React.ReactNode;

  if (needsAuth) {
    view = (
      <div className="container mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-bold">برای مشاهده این صفحه وارد شوید</h1>
        <a href="#/login" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 font-bold text-primary-foreground">
          ورود به حساب
        </a>
      </div>
    );
  } else if (seg.length === 0) {
    view = <HomeView />;
  } else if (seg[0] === "services") {
    if (seg.length === 1) view = <ServicesHub />;
    else view = <CategoryTreePage type="service" segments={seg.slice(1)} />;
  } else if (seg[0] === "materials") {
    if (seg.length === 1) view = <ServicesHub type="material" />;
    else view = <CategoryTreePage type="material" segments={seg.slice(1)} />;
  } else if (seg[0] === "market") {
    if (seg.length === 1) view = <MarketView />;
    else if (seg.length === 3 && seg[1] === "product") view = <MarketProductView slug={seg[2]} />;
    else view = <NotFoundView />;
  } else if (seg[0] === "cart") {
    view = <CartView />;
  } else if (seg[0] === "pros") {
    if (seg.length === 1) view = <ProsList />;
    else if (seg.length === 2) view = <ProProfile slug={seg[1]} />;
    else view = <NotFoundView />;
  } else if (seg[0] === "projects") {
    if (seg.length === 1) view = <ProjectsList />;
    else if (seg.length === 2) view = <ProjectDetail id={seg[1]} />;
    else view = <NotFoundView />;
  } else if (seg[0] === "blog") {
    if (seg.length === 1) view = <BlogList />;
    else if (seg.length === 2 && seg[1] === "category") view = <NotFoundView />;
    else if (seg.length === 3 && seg[1] === "category") view = <BlogCategoryView category={seg[2]} />;
    else if (seg.length === 2) view = <BlogPost slug={seg[1]} />;
    else view = <NotFoundView />;
  } else if (seg[0] === "calculators") {
    view = <CalculatorsView />;
  } else if (seg[0] === "estimator") {
    view = <EstimatorView />;
  } else if (seg[0] === "about") {
    view = <AboutView />;
  } else if (seg[0] === "contact") {
    view = <ContactView />;
  } else if (seg[0] === "pricing") {
    view = <PricingView />;
  } else if (seg[0] === "request") {
    view = <RequestView />;
  } else if (seg[0] === "register-pro") {
    view = <RegisterProView />;
  } else if (seg[0] === "login") {
    view = <LoginView />;
  } else if (seg[0] === "design-system") {
    // Internal showcase (D-006) — noindex: not in sitemap/robots, hash-route only.
    view = <DesignSystemView />;
  } else if (seg[0] === "dashboard") {
    if (seg[1] === "pro") view = <ProDashboard sub={seg[2] ?? ""} />;
    else view = <UserDashboard sub={seg[1] ?? ""} />;
  } else if (seg[0] === "admin") {
    view = <AdminPanel sub={seg[1] ?? ""} />;
  } else {
    view = <NotFoundView />;
  }

  return (
    <>
      <Header />
      <main className="flex-1">{view}</main>
      <Footer />
    </>
  );
}

export default function AppShell() {
  return (
    <DirectionProvider dir="rtl">
      <AuthProvider>
        <BootstrapProvider>
          <div className="flex min-h-screen flex-col">
            <Router />
            <CommandPalette />
          </div>
        </BootstrapProvider>
      </AuthProvider>
    </DirectionProvider>
  );
}

// Spinner export reused by guarded views
export { Spinner };
