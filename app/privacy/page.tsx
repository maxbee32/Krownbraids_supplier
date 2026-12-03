
"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "../components/ui/Logo";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  LockKeyhole,
  ChevronDown,
  Menu,
  X,
  FileText,
  Database,
  Globe,
  Cookie,
  UserCheck,
  Building2,
  CreditCard,
  Mail,
  Shield,
  Trash2,
  Scale,
} from "lucide-react";

const sections = [
  { id: "who", title: "Who we are", icon: Building2 },
  { id: "scope", title: "Who this policy applies to", icon: UserCheck },
  { id: "information", title: "Information we collect", icon: Database },
  { id: "purposes", title: "Why we collect and use your information", icon: FileText },
  { id: "lawful-bases", title: "Our lawful bases for processing", icon: Scale },
  { id: "buyer-information", title: "Buyer and customer information", icon: UsersIcon },
  { id: "sharing", title: "Who we share information with", icon: Globe },
  { id: "transfers", title: "International data transfers", icon: Globe },
  { id: "cookies", title: "Cookies and similar technologies", icon: Cookie },
  { id: "security", title: "How we protect your information", icon: Shield },
  { id: "retention", title: "How long we retain information", icon: Database },
  { id: "rights", title: "Your data protection rights", icon: ShieldCheck },
  { id: "marketing", title: "Marketing communications", icon: Mail },
  { id: "deletion", title: "Account closure and deletion", icon: Trash2 },
  { id: "changes", title: "Changes to this policy", icon: FileText },
  { id: "contact", title: "Contact us", icon: Mail },
];

function UsersIcon({ className }: { className?: string }) {
  return <UserCheck className={className} />;
}

const informationGroups = [
  {
    title: "Supplier account information",
    description:
      "Full name, business email, telephone number, login credentials, authentication information, account role, permissions and preferences.",
  },
  {
    title: "Business information",
    description:
      "Registered business name, trading name, company registration details, business address, website, social media links, VAT information and verification documents.",
  },
  {
    title: "Product and inventory information",
    description:
      "Product names, descriptions, photographs, specifications, categories, brands, prices, stock quantities, SKU references, warehouse information and availability.",
  },
  {
    title: "Orders and buyer information",
    description:
      "Buyer names, business details, contact information, order numbers, product quantities, delivery and billing addresses, order history and communications.",
  },
  {
    title: "Subscription and payment information",
    description:
      "Subscription plans, billing status, payment history, transaction references, invoices and limited payment card information supplied by our payment provider.",
  },
  {
    title: "Technical and security information",
    description:
      "IP addresses, browser and device information, login timestamps, usage logs, error reports and security records.",
  },
];

const purposes = [
  {
    title: "Account management",
    description:
      "Register your business, authenticate users, manage permissions and provide access to the Supplier Platform.",
  },
  {
    title: "Business verification",
    description:
      "Verify business identities, assess supplier applications and help prevent fraudulent accounts.",
  },
  {
    title: "Product and inventory management",
    description:
      "Allow suppliers to upload products, manage stock, update prices and maintain product catalogues.",
  },
  {
    title: "Order management",
    description:
      "Facilitate wholesale orders, provide order tracking, manage fulfilment and enable communication between suppliers and buyers.",
  },
  {
    title: "Subscriptions and billing",
    description:
      "Manage free trials, subscriptions, recurring payments, invoices and payment-related notifications.",
  },
  {
    title: "Customer support",
    description:
      "Respond to enquiries, troubleshoot problems and provide technical assistance.",
  },
  {
    title: "Platform security",
    description:
      "Detect suspicious activity, prevent unauthorised access and protect supplier accounts.",
  },
  {
    title: "Platform improvement",
    description:
      "Understand how suppliers use the Platform and improve features, performance and reliability.",
  },
];

const lawfulBases = [
  {
    title: "Contract",
    description:
      "Processing necessary to provide the Supplier Platform and fulfil our contractual obligations.",
  },
  {
    title: "Legitimate interests",
    description:
      "Securing, maintaining and improving our services, preventing fraud and managing business operations, provided these interests do not override your rights.",
  },
  {
    title: "Legal obligation",
    description:
      "Processing necessary to comply with applicable tax, accounting, regulatory and legal obligations.",
  },
  {
    title: "Consent",
    description:
      "Processing based on your permission, such as optional marketing communications or non-essential cookies.",
  },
];

const sharingGroups = [
  {
    title: "Service providers",
    description:
      "Hosting, database, authentication, infrastructure and technical service providers that support the Platform.",
  },
  {
    title: "Payment providers",
    description:
      "Stripe and other payment providers we may use to process subscription payments and related transactions.",
  },
  {
    title: "Suppliers and buyers",
    description:
      "Information necessary to facilitate wholesale orders and business communications.",
  },
  {
    title: "Email providers",
    description:
      "Services used to send account verification, password reset, billing and operational notifications.",
  },
  {
    title: "Professional advisers",
    description:
      "Lawyers, accountants, insurers and other professional advisers where necessary.",
  },
  {
    title: "Regulatory authorities",
    description:
      "Government bodies, regulators, law enforcement agencies or courts where disclosure is required by law.",
  },
  {
    title: "Business transfers",
    description:
      "A prospective or actual buyer, investor or successor in connection with a merger, acquisition, restructuring or sale of our business.",
  },
];

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-7">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-700">
          {number}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
          Privacy policy
        </span>
      </div>

      <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

function InfoCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-amber-200 hover:shadow-sm">
      <h3 className="font-semibold text-neutral-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        {description}
      </p>
    </div>
  );
}

export default function PrivacyPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* HEADER */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <Link href="/" className="flex-shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/#features"
              className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
            >
              Features
            </Link>
            <Link
              href="/#who-its-for"
              className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
            >
              Who it&apos;s for
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
            >
              How it works
            </Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Start trial
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 hover:bg-neutral-100 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* MOBILE NAVIGATION */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            className="absolute inset-0 bg-neutral-950/40"
            onClick={closeMenu}
            aria-label="Close navigation"
          />

          <div className="absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col bg-white p-6 shadow-2xl">
            <div className="mb-10 flex items-center justify-between">
              <Logo />
              <button
                onClick={closeMenu}
                className="rounded-lg p-2 hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              <Link
                href="/#features"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Features
              </Link>
              <Link
                href="/#who-its-for"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Who it&apos;s for
              </Link>
              <Link
                href="/#how-it-works"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                How it works
              </Link>
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-neutral-200 pt-6">
              <Link
                href="/login"
                onClick={closeMenu}
                className="rounded-lg border border-neutral-200 py-3 text-center text-sm font-medium"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={closeMenu}
                className="rounded-lg bg-neutral-900 py-3 text-center text-sm font-medium text-white"
              >
                Start trial
              </Link>
            </div>
          </div>
        </div>
      )}

      <main className="pt-16 lg:pt-[72px]">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-neutral-200 bg-neutral-50/70 py-16 sm:py-20">
          <div className="absolute inset-0 bg-dot-grid opacity-40" aria-hidden />

          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-amber-100/50 blur-3xl" aria-hidden />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-neutral-500 transition hover:text-neutral-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>

            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                  Data protection
                </span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl">
                Privacy & Data
                <span className="block text-neutral-400">
                  Protection Policy.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 sm:text-lg">
                Your business data and the personal information of your
                customers matter to us. Learn how KrownBraids collects,
                uses, stores and protects information across the Supplier
                Platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Last updated: 28 November 2026
                </span>
                <span className="h-1 w-1 rounded-full bg-neutral-300" />
                <span>16 sections</span>
                <span className="h-1 w-1 rounded-full bg-neutral-300" />
                <span>Supplier Platform</span>
              </div>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: LockKeyhole,
                  title: "Secure information",
                  text: "We use safeguards to protect your business data.",
                },
                {
                  icon: Building2,
                  title: "Business privacy",
                  text: "Understand how supplier information is handled.",
                },
                {
                  icon: UserCheck,
                  title: "Your rights",
                  text: "Know how to access and manage your information.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white/90 p-4 shadow-sm"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-neutral-500">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* POLICY CONTENT */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-16 lg:px-8">

            {/* TABLE OF CONTENTS */}
            <aside className="lg:sticky lg:top-28 lg:h-fit">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <button
                  onClick={() => setTocOpen(!tocOpen)}
                  className="flex w-full items-center justify-between p-5 text-left lg:cursor-default"
                  aria-expanded={tocOpen}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                      On this page
                    </p>
                    <p className="mt-1 text-sm font-semibold text-neutral-900">
                      Contents
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-neutral-500 transition lg:hidden ${
                      tocOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <nav
                  className={`${
                    tocOpen ? "block" : "hidden"
                  } max-h-[65vh] overflow-y-auto border-t border-neutral-100 p-3 lg:block`}
                >
                  {sections.map((section, index) => {
                    const Icon = section.icon;

                    return (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        onClick={() => setTocOpen(false)}
                        className="group flex items-start gap-3 rounded-lg px-3 py-2.5 text-xs leading-5 text-neutral-600 transition hover:bg-amber-50 hover:text-neutral-900"
                      >
                        <span className="mt-0.5 w-5 flex-shrink-0 text-[10px] font-semibold text-neutral-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1">{section.title}</span>
                        <Icon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-neutral-300 transition group-hover:text-amber-600" />
                      </a>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/70 p-5">
                <ShieldCheck className="h-5 w-5 text-amber-700" />
                <h3 className="mt-3 text-sm font-semibold text-neutral-900">
                  Your privacy matters
                </h3>
                <p className="mt-2 text-xs leading-5 text-neutral-600">
                  Have a question about your information? Our privacy team
                  is available to help.
                </p>
                <a
                  href="mailto:privacy@krownbraids.com"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950"
                >
                  Contact privacy team
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="min-w-0 max-w-4xl">

              <div className="mb-12 rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
                <p className="text-sm leading-7 text-neutral-600">
                  Please read this policy carefully. It explains what
                  information we collect when you use the KrownBraids
                  Supplier Platform, why we process it, who may receive
                  it, how long we retain it and the rights available to
                  you under applicable data protection laws.
                </p>
              </div>

              {/* 01 */}
              <section id="who" className="scroll-mt-28 border-b border-neutral-200 pb-12">
                <SectionHeading
                  number="01"
                  title="Who we are"
                  description="KrownBraids Ltd operates the KrownBraids Supplier Platform, an online business management and wholesale marketplace platform."
                />

                <div className="space-y-4 text-sm leading-7 text-neutral-600">
                  <p>
                    KrownBraids Ltd (&quot;KrownBraids&quot;, &quot;we&quot;,
                    &quot;us&quot; or &quot;our&quot;) operates the
                    KrownBraids Supplier Platform.
                  </p>
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                    <p><strong className="text-neutral-900">Company:</strong> KrownBraids Ltd</p>
                    <p><strong className="text-neutral-900">Registered office:</strong> [Registered office address, United Kingdom]</p>
                    <p><strong className="text-neutral-900">Company number:</strong> [Company number]</p>
                    <p><strong className="text-neutral-900">Privacy email:</strong>{" "}
                      <a href="mailto:privacy@krownbraids.com" className="font-medium text-amber-700 hover:underline">
                        privacy@krownbraids.com
                      </a>
                    </p>
                  </div>
                  <p>
                    We act as a data controller for personal information we
                    collect and use to operate the Platform, manage supplier
                    accounts, provide subscriptions, maintain security and
                    improve our services.
                  </p>
                  <p>
                    Where suppliers process buyer or customer information
                    through the Platform, suppliers may act as independent
                    data controllers. Depending on the processing
                    arrangement, KrownBraids may act as a data processor
                    on the supplier&apos;s behalf.
                  </p>
                </div>
              </section>

              {/* 02 */}
              <section id="scope" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="02"
                  title="Who this policy applies to"
                  description="This policy covers individuals and businesses accessing the KrownBraids Supplier Platform."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "Wholesale beauty product suppliers",
                    "Beauty product distributors and manufacturers",
                    "Hair extension, wig and haircare brands",
                    "Beauty product importers and exporters",
                    "Beauty retailers and business sellers",
                    "Authorised employees and account representatives",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4">
                      <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                      <p className="text-sm leading-6 text-neutral-700">{item}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  It covers information collected through supplier
                  registration, business verification, product management,
                  inventory management, wholesale orders, subscriptions,
                  payments and customer communications.
                </p>
              </section>

              {/* 03 */}
              <section id="information" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="03"
                  title="Information we collect"
                  description="Depending on how you use the Platform, we may collect the following categories of information."
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  {informationGroups.map((item) => (
                    <InfoCard key={item.title} {...item} />
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/60 p-5">
                  <p className="text-sm leading-6 text-neutral-700">
                    We collect information you provide directly, information
                    generated through your use of the Platform and limited
                    information from service providers where necessary to
                    operate your account.
                  </p>
                </div>
              </section>

              {/* 04 */}
              <section id="purposes" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="04"
                  title="Why we collect and use your information"
                  description="We use supplier information to operate, secure and improve the Supplier Platform."
                />

                <div className="space-y-3">
                  {purposes.map((item, index) => (
                    <div key={item.title} className="flex gap-4 rounded-xl border border-neutral-200 p-4">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs font-bold text-neutral-600">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-neutral-900">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-neutral-600">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 05 */}
              <section id="lawful-bases" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="05"
                  title="Our lawful bases for processing"
                  description="Under applicable UK data protection law, we rely on the following lawful bases."
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  {lawfulBases.map((item) => (
                    <InfoCard key={item.title} {...item} />
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  Where we rely on consent, you may withdraw it at any
                  time. Withdrawing consent does not affect processing
                  already carried out lawfully before withdrawal.
                </p>
              </section>

              {/* 06 */}
              <section id="buyer-information" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="06"
                  title="How we use buyer and customer information"
                  description="The Supplier Platform may allow you to receive information about businesses and individuals placing orders with you."
                />

                <p className="mb-5 text-sm leading-7 text-neutral-600">
                  As a supplier, you are responsible for handling buyer
                  information lawfully and securely.
                </p>

                <div className="space-y-3">
                  {[
                    "Use buyer information only for legitimate business purposes.",
                    "Process personal information in accordance with applicable data protection laws.",
                    "Keep customer and buyer information secure.",
                    "Do not sell, rent or share buyer information for unrelated marketing purposes.",
                    "Do not use buyer information for unsolicited marketing without an appropriate lawful basis.",
                    "Delete or securely dispose of information when it is no longer needed, subject to legal retention requirements.",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <ShieldCheck className="mt-1 h-4 w-4 flex-shrink-0 text-amber-600" />
                      <p className="text-sm leading-7 text-neutral-600">{item}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                  <p className="text-sm leading-6 text-neutral-700">
                    You must not use the Platform to collect or misuse
                    personal information unlawfully. Where applicable,
                    you are responsible for providing appropriate privacy
                    information to your own customers.
                  </p>
                </div>
              </section>

              {/* 07 */}
              <section id="sharing" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="07"
                  title="Who we share information with"
                  description="We only share information where necessary to operate our services, facilitate transactions or meet legal obligations."
                />

                <div className="space-y-4">
                  {sharingGroups.map((item) => (
                    <InfoCard key={item.title} {...item} />
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  We do not sell supplier personal information to third
                  parties. Where service providers process personal data
                  on our behalf, we require appropriate contractual and
                  security protections.
                </p>
              </section>

              {/* 08 */}
              <section id="transfers" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="08"
                  title="International data transfers"
                  description="Some of our service providers may store or process information outside the United Kingdom or European Economic Area."
                />

                <p className="text-sm leading-7 text-neutral-600">
                  Where personal data is transferred internationally, we
                  use appropriate safeguards where required, such as
                  adequacy regulations, the UK International Data Transfer
                  Agreement, the UK Addendum or EU Standard Contractual
                  Clauses.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  You may contact us to request further information about
                  relevant transfer safeguards.
                </p>
              </section>

              {/* 09 */}
              <section id="cookies" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="09"
                  title="Cookies and similar technologies"
                  description="The Supplier Platform may use cookies and browser storage to support essential functionality and improve your experience."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "Keep you signed in.",
                    "Maintain account sessions.",
                    "Remember your preferences.",
                    "Protect against unauthorised access.",
                    "Support essential Platform functionality.",
                    "Understand Platform usage where analytics are enabled.",
                  ].map((item) => (
                    <div key={item} className="rounded-lg bg-neutral-50 p-4 text-sm text-neutral-700">
                      {item}
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  Strictly necessary cookies may be used without consent
                  where permitted by law. Non-essential analytics and
                  marketing cookies will only be used where the required
                  consent has been obtained.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  You can manage cookie preferences through available
                  Platform settings and your browser.
                </p>
              </section>

              {/* 10 */}
              <section id="security" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="10"
                  title="How we protect your information"
                  description="We implement appropriate technical and organisational measures designed to protect personal information."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "HTTPS encryption for information transmitted between your device and the Platform.",
                    "Secure password hashing.",
                    "Role-based access controls.",
                    "Authentication and account security measures.",
                    "Monitoring of suspicious activity.",
                    "Restricted access to sensitive business information.",
                    "Security updates and infrastructure maintenance.",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4">
                      <LockKeyhole className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                      <p className="text-sm leading-6 text-neutral-600">{item}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  No online platform can guarantee absolute security.
                  You are also responsible for protecting your login
                  credentials, restricting employee access and notifying
                  us promptly if you suspect unauthorised access to your
                  account.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  If a personal data breach occurs, we will take
                  appropriate steps and notify affected individuals and
                  relevant authorities where legally required.
                </p>
              </section>

              {/* 11 */}
              <section id="retention" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="11"
                  title="How long we retain information"
                  description="We retain information only for as long as reasonably necessary for the purposes described in this policy."
                />

                <div className="overflow-hidden rounded-xl border border-neutral-200">
                  {[
                    ["Supplier account information", "While your account remains active and for a reasonable period after closure."],
                    ["Business verification records", "While required for verification, fraud prevention or legal compliance."],
                    ["Product listings", "While published and for a reasonable period after removal."],
                    ["Orders and invoices", "As required by applicable accounting and tax laws."],
                    ["Subscription and payment records", "As required by applicable financial and tax obligations."],
                    ["Technical and security logs", "For periods appropriate to security and operational requirements."],
                    ["Support communications", "For as long as reasonably necessary to resolve enquiries and maintain business records."],
                  ].map(([title, description], index) => (
                    <div
                      key={title}
                      className={`grid gap-2 p-4 sm:grid-cols-[200px_1fr] ${
                        index !== 0 ? "border-t border-neutral-200" : ""
                      }`}
                    >
                      <p className="text-sm font-semibold text-neutral-900">{title}</p>
                      <p className="text-sm leading-6 text-neutral-600">{description}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  Some information may need to be retained after account
                  closure where required by law or necessary to establish,
                  exercise or defend legal claims.
                </p>
              </section>

              {/* 12 */}
              <section id="rights" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="12"
                  title="Your data protection rights"
                  description="Depending on applicable law, you may have the following rights."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Right of access", "Request a copy of personal information we hold about you."],
                    ["Right to rectification", "Request correction of inaccurate or incomplete information."],
                    ["Right to erasure", "Request deletion of personal information where applicable."],
                    ["Right to restriction", "Request restriction of certain processing activities."],
                    ["Right to object", "Object to processing based on legitimate interests and direct marketing."],
                    ["Data portability", "Request transfer of certain personal information where applicable."],
                    ["Withdraw consent", "Withdraw consent where processing is based on your permission."],
                  ].map(([title, description]) => (
                    <InfoCard
                      key={title}
                      title={title}
                      description={description}
                    />
                  ))}
                </div>

                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60 p-5">
                  <h3 className="font-semibold text-neutral-900">
                    How to exercise your rights
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    Contact us at privacy@krownbraids.com. We may request
                    information to verify your identity before processing
                    your request.
                  </p>
                  <p className="mt-3 text-sm leading-6 text-neutral-600">
                    We generally respond within one month, although
                    applicable laws may allow extensions for complex
                    requests.
                  </p>
                  <a
                    href="mailto:privacy@krownbraids.com"
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
                  >
                    Contact privacy team
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  You may also complain to the UK Information
                  Commissioner&apos;s Office (ICO) at{" "}
                  <a
                    href="https://ico.org.uk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-amber-700 hover:underline"
                  >
                    ico.org.uk
                  </a>.
                </p>
              </section>

              {/* 13 */}
              <section id="marketing" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="13"
                  title="Marketing communications"
                  description="We may send operational communications and, where permitted, promotional messages."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "Account verification messages.",
                    "Security notifications.",
                    "Subscription and billing updates.",
                    "Order-related notifications.",
                    "Important Platform announcements.",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3 rounded-lg bg-neutral-50 p-4">
                      <Mail className="h-4 w-4 flex-shrink-0 text-amber-600" />
                      <span className="text-sm text-neutral-700">{item}</span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  Marketing communications will be sent in accordance
                  with applicable electronic marketing and data protection
                  laws. You may unsubscribe from marketing emails at any
                  time using the unsubscribe link or by contacting us.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  Unsubscribing from marketing will not prevent us from
                  sending essential service communications.
                </p>
              </section>

              {/* 14 */}
              <section id="deletion" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="14"
                  title="Account closure and deletion requests"
                  description="You may request closure of your supplier account by contacting us or using an available account management feature."
                />

                <p className="text-sm leading-7 text-neutral-600">
                  Following account closure, we will deactivate your
                  account and delete or anonymise personal information
                  where appropriate.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  Some records may be retained where necessary to comply
                  with legal obligations, resolve disputes, prevent fraud
                  or enforce our agreements.
                </p>

                <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
                  <div className="flex items-start gap-3">
                    <Trash2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-neutral-500" />
                    <p className="text-sm leading-6 text-neutral-600">
                      Closing your account does not automatically cancel
                      outstanding financial obligations or remove records
                      that we are legally required to retain.
                    </p>
                  </div>
                </div>
              </section>

              {/* 15 */}
              <section id="changes" className="scroll-mt-28 border-b border-neutral-200 py-12">
                <SectionHeading
                  number="15"
                  title="Changes to this policy"
                  description="We may update this Privacy & Data Protection Policy from time to time."
                />

                <p className="text-sm leading-7 text-neutral-600">
                  Changes may reflect updates to our services, technology,
                  legal obligations or business operations.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  Where material changes are made, we will provide
                  reasonable notice through email or the Supplier
                  Platform.
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-600">
                  The updated version will be published on this page
                  with a revised last-updated date.
                </p>
              </section>

              {/* 16 */}
              <section id="contact" className="scroll-mt-28 py-12">
                <SectionHeading
                  number="16"
                  title="Contact us"
                  description="For questions about this policy, your personal information or your data protection rights, contact KrownBraids."
                />

                <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                  <div className="bg-neutral-950 p-6 text-white sm:p-8">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold">
                      We&apos;re here to help.
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-neutral-400">
                      Contact our team if you have any questions about
                      how your information is collected, used or protected.
                    </p>
                  </div>

                  <div className="space-y-4 p-6 sm:p-8">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                        Company
                      </p>
                      <p className="mt-1 font-semibold text-neutral-900">
                        KrownBraids Ltd
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                        Registered office
                      </p>
                      <p className="mt-1 text-sm text-neutral-700">
                        [Registered office address, United Kingdom]
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                        Company number
                      </p>
                      <p className="mt-1 text-sm text-neutral-700">
                        [Company number]
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                        Privacy enquiries
                      </p>
                      <a
                        href="mailto:privacy@krownbraids.com"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:underline"
                      >
                        privacy@krownbraids.com
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </section>

            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-neutral-800 bg-neutral-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo variant="light" />
              <p className="mt-4 max-w-xs text-sm leading-6 text-neutral-400">
                The complete platform for beauty product suppliers.
                Manage products, inventory, wholesale orders and grow
                your business.
              </p>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-semibold">Platform</h4>
              <div className="space-y-3 text-sm text-neutral-400">
                <Link href="/#features" className="block hover:text-white">
                  Features
                </Link>
                <Link href="/#who-its-for" className="block hover:text-white">
                  Who it&apos;s for
                </Link>
                <Link href="/#how-it-works" className="block hover:text-white">
                  How it works
                </Link>
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-semibold">Company</h4>
              <div className="space-y-3 text-sm text-neutral-400">
                <Link href="/" className="block hover:text-white">About</Link>
                <Link href="/contact" className="block hover:text-white">Contact</Link>
                <Link href="/signup" className="block hover:text-white">Get started</Link>
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-semibold">Legal</h4>
              <div className="space-y-3 text-sm text-neutral-400">
                <Link href="/privacy" className="block text-amber-400">Privacy policy</Link>
                <Link href="/terms" className="block hover:text-white">Terms & Conditions</Link>
                <a href="mailto:privacy@krownbraids.com" className="block hover:text-white">
                  Privacy enquiries
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-neutral-800 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-neutral-500">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>
            <p className="text-xs text-neutral-500">
              Built for beauty product suppliers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
