
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "./components/ui/Button";
import { Logo } from "./components/ui/Logo";
import {
  ArrowRight,
  Check,
  Menu,
  X,
  Package,
  TrendingUp,
  Warehouse,
  Users,
  ShieldCheck,
  Gauge,
  Handshake,
  BarChart3,
  Boxes,
  Truck,
  Building2,
  Globe2,
  Store,
  ShoppingBag,
  Star,
  ArrowUpRight,
  CircleCheck,
  ChartNoAxesCombined,
  CreditCard,
  ClipboardList,
  Bell,
  Search,
  Sparkles,
  Layers3,
  ChevronRight,
  Play,
  Clock3,
  Zap,
} from "lucide-react";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-neutral-900">

      {/* NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          <Link href="/" aria-label="KrownBraids home" className="flex-shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {[
              ["Features", "#features"],
              ["Who it's for", "#who-its-for"],
              ["How it works", "#how-it-works"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link href="/login">
              <Button
                variant="ghost"
                className="px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                Sign in
              </Button>
            </Link>

            <Link href="/signup">
              <Button className="rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800">
                Start free trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-xl border border-neutral-200 p-2.5 text-neutral-700 transition hover:bg-neutral-100 md:hidden"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* MOBILE MENU */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-neutral-950/50 backdrop-blur-sm"
          />

          <div className="absolute right-0 top-0 flex h-full w-[min(340px,88vw)] flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-6">
              <Logo />

              <button
                type="button"
                onClick={closeMobileMenu}
                className="rounded-xl p-2 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-7 flex flex-col gap-2">
              {[
                ["Features", "#features"],
                ["Who it's for", "#who-its-for"],
                ["How it works", "#how-it-works"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMobileMenu}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto space-y-3 border-t border-neutral-100 pt-6">
              <Link href="/login" onClick={closeMobileMenu} className="block">
                <Button
                  variant="outline"
                  className="w-full justify-center rounded-xl py-3"
                >
                  Sign in
                </Button>
              </Link>

              <Link href="/signup" onClick={closeMobileMenu} className="block">
                <Button className="w-full justify-center rounded-xl bg-neutral-950 py-3 text-white hover:bg-neutral-800">
                  Start free trial
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <main>

        {/* HERO */}
        <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-44">

          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(245,158,11,0.10),transparent_35%),radial-gradient(circle_at_10%_80%,rgba(0,0,0,0.035),transparent_35%)]"
            aria-hidden
          />

          <div className="pointer-events-none absolute inset-0 opacity-[0.22] [background-image:radial-gradient(#a3a3a3_0.7px,transparent_0.7px)] [background-size:24px_24px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">

            {/* Hero copy */}
            <div className="relative z-10 text-center lg:text-left">

              

              <h1 className="text-[2.7rem] font-semibold leading-[1.08] tracking-[-0.055em] text-neutral-950 sm:text-5xl lg:text-[4.25rem]">
                Run your beauty supply business.
                <span className="mt-2 block text-neutral-400">
                  All in one place.
                </span>
              </h1>

              <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-neutral-600 sm:text-lg lg:mx-0">
                From product inventory and wholesale orders to customer
                management and business insights, KrownBraids brings
                your entire supply operation together.
              </p>

              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Link href="/signup">
                  <Button className="group w-full rounded-xl bg-neutral-950 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-neutral-900/10 transition hover:-translate-y-0.5 hover:bg-neutral-800 sm:w-auto">
                    Start your 60-day free trial
                    <ArrowRight className="ml-2 h-4 w-4 transition group-hover:translate-x-1" />
                  </Button>
                </Link>

                <Link href="#features">
                  <Button
                    variant="outline"
                    className="w-full rounded-xl border-neutral-300 bg-white px-7 py-4 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 sm:w-auto"
                  >
                    Explore the platform
                  </Button>
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-neutral-500 lg:justify-start">
                {[
                  "60-day free trial",
                  "No setup fees",
                  "Cancel anytime",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <CircleCheck className="h-4 w-4 text-emerald-600" />
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-12 hidden items-center gap-4 border-t border-neutral-200 pt-7 lg:flex">
                <div className="flex -space-x-2">
                  {["KB", "WS", "BS", "SP"].map((initials, i) => (
                    <div
                      key={initials}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold ${
                        i % 2 === 0
                          ? "bg-neutral-900 text-white"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {initials}
                    </div>
                  ))}
                </div>

                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((item) => (
                      <Star
                        key={item}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-neutral-500">
                    Built for the way beauty suppliers work.
                  </p>
                </div>
              </div>
            </div>

            {/* Dashboard preview */}
            <div className="relative mx-auto w-full max-w-[620px] lg:mx-0">

              <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-br from-amber-200/40 via-neutral-100 to-transparent blur-3xl" />

              <div className="relative rotate-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_30px_100px_-30px_rgba(0,0,0,0.25)] sm:rounded-3xl">

                {/* Dashboard topbar */}
                <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950">
                      <Warehouse className="h-4 w-4 text-white" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-neutral-900">
                        KrownBraids
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        Supplier workspace
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative rounded-lg bg-neutral-50 p-2">
                      <Bell className="h-4 w-4 text-neutral-500" />
                      <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-900">
                      KB
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-[42px_1fr] sm:grid-cols-[54px_1fr]">

                  {/* Mini sidebar */}
                  <div className="space-y-4 border-r border-neutral-100 bg-neutral-50/80 px-2 py-5 sm:px-3">
                    {[
                      Gauge,
                      ShoppingBag,
                      ClipboardList,
                      Users,
                      CreditCard,
                      BarChart3,
                    ].map((Icon, i) => (
                      <div
                        key={i}
                        className={`flex h-8 w-full items-center justify-center rounded-lg ${
                          i === 0
                            ? "bg-neutral-900 text-white"
                            : "text-neutral-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                    ))}
                  </div>

                  {/* Main dashboard preview */}
                  <div className="min-w-0 p-3 sm:p-5">

                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-neutral-900 sm:text-base">
                          Overview
                        </h3>
                        <p className="mt-1 text-[10px] text-neutral-400 sm:text-xs">
                          Here&apos;s what&apos;s happening today
                        </p>
                      </div>

                      <span className="rounded-lg border border-neutral-200 px-2 py-1.5 text-[9px] text-neutral-500 sm:text-[10px]">
                        This month
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
                      {[
                        {
                          label: "Total revenue",
                          value: "£24,850",
                          change: "+12.8%",
                          icon: TrendingUp,
                        },
                        {
                          label: "Total orders",
                          value: "1,284",
                          change: "+8.4%",
                          icon: ShoppingBag,
                        },
                        {
                          label: "Products",
                          value: "856",
                          change: "In catalogue",
                          icon: Package,
                        },
                        {
                          label: "Customers",
                          value: "342",
                          change: "Active buyers",
                          icon: Users,
                        },
                      ].map((stat) => {
                        const Icon = stat.icon;

                        return (
                          <div
                            key={stat.label}
                            className="rounded-xl border border-neutral-100 bg-white p-3 sm:p-4"
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-[9px] font-medium text-neutral-400 sm:text-[10px]">
                                {stat.label}
                              </p>
                              <Icon className="h-3.5 w-3.5 text-neutral-400" />
                            </div>

                            <p className="mt-2 text-base font-bold tracking-tight text-neutral-900 sm:text-xl">
                              {stat.value}
                            </p>

                            <p className="mt-1 text-[9px] font-medium text-emerald-600 sm:text-[10px]">
                              {stat.change}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Chart */}
                    <div className="mt-3 rounded-xl border border-neutral-100 p-3 sm:p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-neutral-900">
                            Sales performance
                          </p>
                          <p className="mt-1 text-[9px] text-neutral-400">
                            Revenue overview
                          </p>
                        </div>

                        <ChartNoAxesCombined className="h-4 w-4 text-neutral-400" />
                      </div>

                      <div className="mt-4 flex h-[90px] items-end gap-2 sm:h-[115px] sm:gap-3">
                        {[36, 50, 42, 70, 55, 76, 62, 88, 72, 96, 82, 100].map(
                          (height, i) => (
                            <div
                              key={i}
                              className="flex h-full flex-1 items-end"
                            >
                              <div
                                className={`w-full rounded-t-md ${
                                  i === 11
                                    ? "bg-amber-500"
                                    : "bg-neutral-200"
                                }`}
                                style={{ height: `${height}%` }}
                              />
                            </div>
                          )
                        )}
                      </div>

                      <div className="mt-3 flex justify-between text-[9px] text-neutral-400">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May</span>
                        <span>Jun</span>
                      </div>
                    </div>

                    {/* Recent orders */}
                    <div className="mt-3 rounded-xl border border-neutral-100 p-3 sm:p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-neutral-900">
                          Recent orders
                        </p>
                        <span className="text-[9px] font-medium text-neutral-500">
                          View all
                        </span>
                      </div>

                      <div className="mt-3 space-y-3">
                        {[
                          ["ORD-2041", "Braiding hair bundle", "£420", "Paid"],
                          ["ORD-2040", "Premium extensions", "£280", "Pending"],
                        ].map((order) => (
                          <div
                            key={order[0]}
                            className="flex items-center justify-between gap-2"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                                <Package className="h-3.5 w-3.5 text-neutral-500" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold text-neutral-800">
                                  {order[0]}
                                </p>
                                <p className="truncate text-[9px] text-neutral-400">
                                  {order[1]}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-shrink-0 items-center gap-2">
                              <span className="text-[10px] font-semibold text-neutral-900">
                                {order[2]}
                              </span>
                              <span
                                className={`rounded-full px-2 py-1 text-[8px] font-medium ${
                                  order[3] === "Paid"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {order[3]}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating notification */}
              <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl sm:flex lg:-left-12">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Check className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-neutral-900">
                    Order processed
                  </p>
                  <p className="mt-1 text-[10px] text-neutral-500">
                    Your business is moving
                  </p>
                </div>
              </div>

              <div className="absolute -right-4 -top-7 hidden rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl sm:block lg:-right-7">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-amber-50 p-2">
                    <TrendingUp className="h-4 w-4 text-amber-700" />
                  </div>
                  <div>
                    <p className="text-[10px] text-neutral-400">Business insights</p>
                    <p className="text-sm font-bold text-neutral-900">
                      All in one place
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* VALUE PROPOSITION */}
        <section className="border-y border-neutral-200 bg-neutral-50">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-9 sm:px-6 md:grid-cols-4 lg:px-8">
            {valueProps.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                    <Icon className="h-5 w-5 text-neutral-800" />
                  </div>
                  <span className="text-xs font-semibold text-neutral-700 sm:text-sm">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* WHO IT'S FOR */}
        <section id="who-its-for" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                Made for your industry
              </span>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
                Built for the beauty supply business.
              </h2>

              <p className="mt-5 text-base leading-7 text-neutral-500">
                Whether you&apos;re a wholesaler, distributor or manufacturer,
                KrownBraids gives you the tools to manage your business
                with confidence.
              </p>
            </div>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {whoItsFor.map((item, i) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.name}
                    className="group rounded-2xl border border-neutral-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-xl hover:shadow-neutral-900/5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-950 text-white transition group-hover:bg-amber-600">
                        <Icon className="h-5 w-5" />
                      </div>

                      <span className="text-xs font-semibold text-neutral-300">
                        0{i + 1}
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-semibold text-neutral-950">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-neutral-500">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section
          id="features"
          className="scroll-mt-24 border-y border-neutral-200 bg-neutral-50 py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                  Everything connected
                </span>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
                  One platform.
                  <span className="block text-neutral-400">
                    Your entire operation.
                  </span>
                </h2>
              </div>

              <p className="max-w-md text-sm leading-7 text-neutral-500">
                Stop switching between spreadsheets, messages and
                disconnected tools. Manage your wholesale business
                from one organised workspace.
              </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, i) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className={`group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-xl hover:shadow-neutral-900/5 ${
                      i === 0 || i === 3 ? "lg:col-span-1" : ""
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-950 text-white transition group-hover:bg-amber-600">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="mt-7 text-lg font-semibold text-neutral-950">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-neutral-500">
                      {feature.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-neutral-400 transition group-hover:text-amber-700">
                      <span>Explore capability</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-amber-100/70 opacity-0 blur-3xl transition group-hover:opacity-100" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-24 py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                Getting started
              </span>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
                Start selling in four simple steps.
              </h2>

              <p className="mt-4 text-base leading-7 text-neutral-500">
                Set up your supplier workspace and get ready to manage
                your wholesale operation.
              </p>
            </div>

            <div className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              <div className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-neutral-200 lg:block" />

              {howItWorks.map((step, i) => (
                <div key={step.title} className="relative text-center">
                  <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-base font-bold text-neutral-950 shadow-sm">
                    {String(i + 1).padStart(2, "0")}
                  </div>

                  <h3 className="mt-6 text-base font-semibold text-neutral-950">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-2 max-w-[230px] text-sm leading-6 text-neutral-500">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY KROWNBRAIDS */}
        <section className="bg-neutral-950 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
                The KrownBraids difference
              </span>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                More control over your business.
              </h2>

              <p className="mt-4 text-base leading-7 text-neutral-400">
                Spend less time managing disconnected processes and
                more time building your supplier business.
              </p>
            </div>

            <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
              {whyChooseUs.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="mt-6 text-lg font-semibold text-white">
                      {item.title}
                    </h3>

                    <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-neutral-400">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(245,158,11,0.12),transparent_55%)]" />

          <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-950 text-amber-400">
              <Zap className="h-6 w-6" />
            </div>

            <h2 className="mt-7 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
              Your next stage of growth starts here.
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-neutral-500 sm:text-lg">
              Bring your products, orders, customers and business
              operations together with KrownBraids.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/signup">
                <Button className="group w-full rounded-xl bg-neutral-950 px-8 py-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-neutral-800 sm:w-auto">
                  Start your 60-day free trial
                  <ArrowRight className="ml-2 h-4 w-4 transition group-hover:translate-x-1" />
                </Button>
              </Link>

              <Link href="/contact">
                <Button
                  variant="outline"
                  className="w-full rounded-xl border-neutral-300 px-8 py-4 text-sm font-semibold text-neutral-800 hover:bg-neutral-50 sm:w-auto"
                >
                  Talk to our team
                </Button>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                No setup fees
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Cancel anytime
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                60-day trial
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-neutral-800 bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">

            <div className="col-span-2 md:col-span-1">
              <Logo variant="light" />

              <p className="mt-5 max-w-xs text-sm leading-7 text-neutral-400">
                The operating platform for wholesale beauty suppliers.
                Manage your products, orders and business in one place.
              </p>
            </div>

            {footerLinks.map((column) => (
              <div key={column.heading}>
                <h4 className="mb-5 text-sm font-semibold text-white">
                  {column.heading}
                </h4>

                <ul className="space-y-3">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-neutral-400 transition hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-5 border-t border-neutral-800 pt-8 md:flex-row md:items-center md:justify-between">
            <p className="text-xs text-neutral-500">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>

            <div className="flex flex-wrap gap-6">
              <Link
                href="/privacy"
                className="text-xs text-neutral-500 transition hover:text-white"
              >
                Privacy
              </Link>

              <Link
                href="/terms"
                className="text-xs text-neutral-500 transition hover:text-white"
              >
                Terms
              </Link>

              <Link
                href="/contact"
                className="text-xs text-neutral-500 transition hover:text-white"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* DATA */

const valueProps = [
  { icon: ShieldCheck, label: "60-day free trial" },
  { icon: Gauge, label: "Quick setup" },
  { icon: Handshake, label: "Human support" },
  { icon: Globe2, label: "Built for UK suppliers" },
];

const features = [
  {
    icon: Package,
    title: "Product catalogue",
    description:
      "Create detailed product listings with descriptions, images, wholesale pricing and product variations.",
  },
  {
    icon: Warehouse,
    title: "Inventory management",
    description:
      "Keep track of stock levels, monitor inventory and manage your available products from one place.",
  },
  {
    icon: ShoppingBag,
    title: "Wholesale orders",
    description:
      "Manage incoming orders, monitor order progress and organise your fulfilment workflow.",
  },
  {
    icon: Users,
    title: "Customer management",
    description:
      "Organise your buyer relationships and manage the customers who purchase from your business.",
  },
  {
    icon: CreditCard,
    title: "Payments and transactions",
    description:
      "Keep track of transaction records and manage payment information within your supplier workspace.",
  },
  {
    icon: BarChart3,
    title: "Business insights",
    description:
      "Understand your sales activity, monitor performance and make informed business decisions.",
  },
];

const whoItsFor = [
  {
    icon: Boxes,
    name: "Wholesalers",
    description: "Manage bulk orders, product ranges and wholesale customers.",
  },
  {
    icon: Truck,
    name: "Distributors",
    description: "Organise your product distribution and customer orders.",
  },
  {
    icon: Building2,
    name: "Manufacturers",
    description: "Manage your catalogue and sell directly to trade buyers.",
  },
  {
    icon: Globe2,
    name: "Importers",
    description: "Keep your product supply and wholesale operations organised.",
  },
  {
    icon: Star,
    name: "Beauty brands",
    description: "Manage your brand's products and wholesale relationships.",
  },
  {
    icon: Store,
    name: "Beauty retailers",
    description: "Organise your stock and manage your supplier business.",
  },
];

const howItWorks = [
  {
    title: "Create your account",
    description: "Register and set up your supplier profile.",
  },
  {
    title: "Add your products",
    description: "Build your catalogue and enter your wholesale prices.",
  },
  {
    title: "Manage your orders",
    description: "Keep track of customer orders and fulfilment.",
  },
  {
    title: "Grow your business",
    description: "Use your workspace to manage and develop your operation.",
  },
];

const whyChooseUs = [
  {
    icon: Gauge,
    title: "A simpler workflow",
    description:
      "Bring your everyday supplier operations into one organised workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Designed for beauty",
    description:
      "A platform shaped around the products, customers and workflows of the beauty supply industry.",
  },
  {
    icon: Handshake,
    title: "Support when you need it",
    description:
      "Get assistance as you set up and manage your supplier business.",
  },
];

const footerLinks = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
    ],
  },
  {
    heading: "For suppliers",
    links: [
      { label: "Wholesalers", href: "#who-its-for" },
      { label: "Distributors", href: "#who-its-for" },
      { label: "Manufacturers", href: "#who-its-for" },
      { label: "Beauty brands", href: "#who-its-for" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Help", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];
