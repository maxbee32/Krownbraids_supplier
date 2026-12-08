
"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileText,
  ShieldCheck,
  Scale,
  Clock,
  Mail,
  Menu,
  X,
} from "lucide-react";

import { Logo } from "../components/ui/Logo";
import { Button } from "../components/ui/Button";

const sections = [
  { id: "about", title: "About KrownBraids and these Terms" },
  { id: "platform", title: "About the Supplier Platform" },
  { id: "eligibility", title: "Supplier Eligibility and Account Registration" },
  { id: "verification", title: "Supplier Verification and Approval" },
  { id: "responsibilities", title: "Supplier Responsibilities" },
  { id: "listings", title: "Product Listings and Descriptions" },
  { id: "safety", title: "Product Safety and Legal Compliance" },
  { id: "orders", title: "Orders and Order Management" },
  { id: "payments", title: "Pricing, Payments and Platform Fees" },
  { id: "shipping", title: "Shipping, Delivery and Fulfilment" },
  { id: "returns", title: "Returns, Refunds and Cancellations" },
  { id: "complaints", title: "Customer Service and Complaints" },
  { id: "subscriptions", title: "Supplier Subscriptions" },
  { id: "prohibited", title: "Prohibited Products and Activities" },
  { id: "intellectual-property", title: "Intellectual Property and Product Images" },
  { id: "data-protection", title: "Data Protection and Customer Information" },
  { id: "termination", title: "Platform Monitoring, Suspension and Termination" },
  { id: "liability", title: "Liability and Indemnification" },
  { id: "changes", title: "Changes to These Terms" },
  { id: "law", title: "Governing Law and Disputes" },
  { id: "contact", title: "Contact Information" },
];

const termsContent: { id: string; content: ReactNode }[] = [
  {
    id: "about",
    content: (
      <>
        <p>
          KrownBraids is operated by <strong>KrownBraids Ltd</strong>, a
          company registered in England and Wales (company number{" "}
          <strong>[Company number]</strong>), with its registered office at{" "}
          <strong>[Registered office address]</strong> (&quot;KrownBraids&quot;, &quot;we&quot;,
          &quot;us&quot; or &quot;our&quot;).
        </p>
        <p>
          These Supplier Terms & Conditions (&quot;Terms&quot;) govern your registration,
          access to and use of the KrownBraids Supplier Platform.
        </p>
        <p>
          By registering as a supplier, creating product listings, subscribing
          to a supplier plan or accepting orders through the Platform, you
          agree to these Terms and our Privacy & Data Protection Policy.
        </p>
        <p>
          If you do not agree with these Terms, you must not register or
          operate a supplier account.
        </p>
      </>
    ),
  },
  {
    id: "platform",
    content: (
      <>
        <p>
          KrownBraids operates an online beauty marketplace that enables
          independent suppliers to showcase and sell hair products, wigs,
          extensions, braiding accessories and other approved beauty-related
          products.
        </p>
        <p>The Supplier Platform provides tools to:</p>
        <ul>
          <li>Create and manage product listings.</li>
          <li>Upload product photographs and descriptions.</li>
          <li>Manage inventory and stock availability.</li>
          <li>Receive and process customer orders.</li>
          <li>Monitor order statuses and fulfilment.</li>
          <li>Manage customer enquiries.</li>
          <li>Access supplier dashboards and business insights.</li>
          <li>Subscribe to available supplier membership plans.</li>
        </ul>
        <h3>Independent supplier relationship</h3>
        <p>
          KrownBraids acts as a marketplace intermediary. Suppliers operate
          independently and are not employees, agents, franchisees or business
          partners of KrownBraids.
        </p>
        <p>
          Unless expressly agreed otherwise in writing, the contract for the
          sale of products is between the supplier and the customer. Suppliers
          remain responsible for the products they list and sell through the
          Platform.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    content: (
      <>
        <p>To register as a supplier, you must:</p>
        <ul>
          <li>Be at least 18 years old.</li>
          <li>
            Be legally entitled to operate a business or sell products in your
            jurisdiction.
          </li>
          <li>Provide accurate business and contact information.</li>
          <li>Provide any requested business registration documents.</li>
          <li>Maintain a valid email address and contact number.</li>
          <li>Agree to these Terms and applicable Platform policies.</li>
        </ul>
        <p>
          You must ensure that your supplier account information remains
          accurate and up to date.
        </p>
        <p>
          You are responsible for protecting your login credentials and all
          activity conducted through your account. Notify us promptly if you
          suspect unauthorised access.
        </p>
        <p>
          Supplier accounts must not be sold, transferred or shared without
          our prior written consent.
        </p>
      </>
    ),
  },
  {
    id: "verification",
    content: (
      <>
        <p>
          KrownBraids may conduct verification checks before approving a
          supplier account or allowing products to be published.
        </p>
        <p>Verification may include:</p>
        <ul>
          <li>Business identity checks.</li>
          <li>Business registration information.</li>
          <li>Contact information verification.</li>
          <li>Review of product categories.</li>
          <li>Review of submitted business documents.</li>
          <li>Additional checks where required by law.</li>
        </ul>
        <p>
          We may request additional documentation, reject applications or
          suspend approval where submitted information cannot be verified.
        </p>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-neutral-900">Verification notice</p>
          <p className="mt-1 text-sm">
            A verified supplier status or badge indicates that certain checks
            have been completed. It does not constitute an endorsement,
            guarantee or certification of a supplier, its products or its
            business practices.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "responsibilities",
    content: (
      <>
        <p>
          Suppliers are solely responsible for operating their businesses and
          fulfilling their obligations to customers.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>Maintain sufficient stock for products listed as available.</li>
          <li>Ensure all product information is accurate.</li>
          <li>Process and fulfil accepted orders promptly.</li>
          <li>Dispatch products within stated processing periods.</li>
          <li>Maintain appropriate packaging standards.</li>
          <li>Respond to customer enquiries within a reasonable timeframe.</li>
          <li>
            Handle refunds, returns and complaints in accordance with
            applicable law.
          </li>
          <li>Maintain legally required registrations, licences and insurance.</li>
          <li>Comply with applicable consumer protection and product safety laws.</li>
          <li>
            Notify KrownBraids of significant changes affecting your ability
            to fulfil orders.
          </li>
        </ul>
        <p>
          You must not accept orders for products that you cannot reasonably
          supply.
        </p>
      </>
    ),
  },
  {
    id: "listings",
    content: (
      <>
        <p>
          Suppliers are responsible for all information published in their
          product listings.
        </p>
        <p>Each listing must contain accurate and relevant information, including:</p>
        <ul>
          <li>Product name and category.</li>
          <li>Product description and photographs.</li>
          <li>Available colours, lengths and sizes.</li>
          <li>Materials and composition, where relevant.</li>
          <li>Product condition.</li>
          <li>Selling price and applicable charges.</li>
          <li>Stock availability.</li>
          <li>Shipping and delivery information.</li>
        </ul>
        <p>You must not:</p>
        <ul>
          <li>Misrepresent the quality, origin or characteristics of a product.</li>
          <li>Use misleading photographs or descriptions.</li>
          <li>Advertise counterfeit or imitation branded products.</li>
          <li>Make unsupported claims about product performance.</li>
          <li>Publish products you do not have the legal right to sell.</li>
        </ul>
        <p>
          KrownBraids may remove, restrict or request changes to listings that
          violate these requirements.
        </p>
      </>
    ),
  },
  {
    id: "safety",
    content: (
      <>
        <p>
          Suppliers are responsible for ensuring that every product they sell
          complies with applicable laws and regulations.
        </p>
        <p>This includes, where relevant:</p>
        <ul>
          <li>UK product safety requirements.</li>
          <li>Applicable cosmetic product regulations.</li>
          <li>Product labelling and ingredient disclosure requirements.</li>
          <li>Import and customs requirements.</li>
          <li>Consumer protection legislation.</li>
          <li>Intellectual property laws.</li>
          <li>Product recall and safety reporting obligations.</li>
        </ul>
        <p>
          Suppliers must not list dangerous, prohibited, counterfeit or
          unlawfully marketed products.
        </p>
        <p>
          Where a product is subject to safety concerns or a recall, suppliers
          must promptly notify KrownBraids and take appropriate corrective
          action, including removing affected products where necessary.
        </p>
      </>
    ),
  },
  {
    id: "orders",
    content: (
      <>
        <p>
          When a customer purchases a product through KrownBraids, the supplier
          is responsible for managing and fulfilling the order in accordance
          with the applicable order terms.
        </p>
        <p>Suppliers agree to:</p>
        <ul>
          <li>Monitor incoming orders.</li>
          <li>Accept or reject orders within the applicable processing period.</li>
          <li>Confirm product availability.</li>
          <li>Prepare accepted orders for dispatch.</li>
          <li>Update order statuses accurately.</li>
          <li>Provide tracking information where available.</li>
          <li>Notify customers of unexpected delays.</li>
          <li>Fulfil orders in accordance with advertised descriptions.</li>
        </ul>
        <p>
          Suppliers must not deliberately cancel confirmed orders because of
          avoidable stock management failures or price changes.
        </p>
        <p>
          KrownBraids may monitor order fulfilment performance and take
          appropriate action where repeated failures negatively affect
          customers.
        </p>
      </>
    ),
  },
  {
    id: "payments",
    content: (
      <>
        <p>
          Suppliers are responsible for setting their product prices. All
          advertised prices must be accurate and must clearly communicate
          applicable taxes, delivery charges and other costs before customers
          complete their purchases.
        </p>
        <p>Depending on the applicable supplier arrangement, KrownBraids may charge:</p>
        <ul>
          <li>Subscription fees.</li>
          <li>Marketplace commissions.</li>
          <li>Transaction fees.</li>
          <li>Payment processing fees.</li>
          <li>Other fees expressly disclosed before they become applicable.</li>
        </ul>
        <p>
          The applicable fees and payment arrangements will be communicated
          through the Supplier Platform, subscription information or relevant
          checkout process.
        </p>
        <p>
          Suppliers agree to the fee structure disclosed to them before
          accepting the relevant service or transaction.
        </p>
        <p>
          Suppliers are responsible for their own tax obligations, accounting
          records and financial reporting.
        </p>
      </>
    ),
  },
  {
    id: "shipping",
    content: (
      <>
        <p>
          Unless another fulfilment arrangement has been expressly agreed,
          suppliers are responsible for arranging delivery of products to
          customers.
        </p>
        <p>Suppliers must:</p>
        <ul>
          <li>Package products appropriately.</li>
          <li>Use reliable delivery services.</li>
          <li>Dispatch orders within advertised processing times.</li>
          <li>Provide accurate tracking information where available.</li>
          <li>Communicate delivery delays.</li>
          <li>Take reasonable steps to prevent loss or damage during fulfilment.</li>
        </ul>
        <p>
          Suppliers must ensure that delivery charges and estimated delivery
          periods are accurately displayed.
        </p>
        <p>
          Responsibility for delivery, risk and ownership must be handled in
          accordance with the applicable customer contract and consumer
          protection laws.
        </p>
      </>
    ),
  },
  {
    id: "returns",
    content: (
      <>
        <p>
          Suppliers must maintain a fair and legally compliant returns and
          refund process.
        </p>
        <p>
          You must comply with applicable consumer cancellation rights,
          including statutory distance-selling rights where relevant.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>Provide customers with clear returns information.</li>
          <li>Respond to return requests promptly.</li>
          <li>Process eligible refunds within legally required periods.</li>
          <li>Address defective, damaged or incorrectly supplied products.</li>
          <li>Honour applicable consumer rights.</li>
          <li>Avoid misleading or unlawful non-refundable policies.</li>
        </ul>
        <p>
          A supplier&apos;s internal returns policy cannot override a customer&apos;s
          statutory consumer rights.
        </p>
        <p>
          KrownBraids may assist with customer complaints and disputes but
          does not automatically assume responsibility for refunds owed by
          suppliers.
        </p>
      </>
    ),
  },
  {
    id: "complaints",
    content: (
      <>
        <p>
          Suppliers must provide reasonable customer support for products
          purchased through KrownBraids.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>Respond professionally to customer enquiries.</li>
          <li>Investigate complaints fairly.</li>
          <li>Provide accurate order updates.</li>
          <li>Resolve product-related issues promptly.</li>
          <li>Cooperate with KrownBraids when investigating disputes.</li>
        </ul>
        <p>
          Repeated failure to respond to customers or resolve legitimate
          complaints may result in account restrictions or other action under
          these Terms.
        </p>
      </>
    ),
  },
  {
    id: "subscriptions",
    content: (
      <>
        <p>
          KrownBraids may offer different supplier subscription plans with
          varying features, access levels and benefits.
        </p>
        <p>
          Subscription fees, billing periods, trial periods and included
          features will be displayed before purchase.
        </p>
        <p>Unless otherwise stated:</p>
        <ul>
          <li>Subscriptions are billed in advance.</li>
          <li>Subscriptions renew automatically at the end of each billing period.</li>
          <li>
            Suppliers may cancel subscriptions through the available account
            settings or by contacting us.
          </li>
          <li>Cancellation takes effect at the end of the current billing period.</li>
          <li>Fees already paid are not refundable except where required by law.</li>
          <li>
            KrownBraids may change subscription prices with reasonable advance
            notice.
          </li>
        </ul>
        <p>
          Failure to pay subscription fees may result in suspension of premium
          features, listings or supplier account benefits, subject to applicable
          law and any notice requirements.
        </p>
      </>
    ),
  },
  {
    id: "prohibited",
    content: (
      <>
        <p>Suppliers must not use KrownBraids to sell or promote:</p>
        <ul>
          <li>Counterfeit or stolen products.</li>
          <li>Products that infringe intellectual property rights.</li>
          <li>Illegal or prohibited goods.</li>
          <li>Unsafe or recalled products.</li>
          <li>Misleading or falsely advertised products.</li>
          <li>Products that violate applicable trading regulations.</li>
        </ul>
        <p>Suppliers must not:</p>
        <ul>
          <li>Create fake orders or reviews.</li>
          <li>Manipulate ratings or customer feedback.</li>
          <li>Mislead customers about product availability.</li>
          <li>Use customer information for unauthorised marketing.</li>
          <li>Attempt to interfere with the Platform.</li>
          <li>Engage in fraudulent transactions.</li>
          <li>Circumvent applicable marketplace fees.</li>
        </ul>
        <p>
          KrownBraids may remove prohibited listings and restrict or suspend
          accounts involved in these activities.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    content: (
      <>
        <p>
          Suppliers retain ownership of their original product photographs,
          descriptions, branding and other intellectual property, subject to
          any third-party rights.
        </p>
        <p>
          By uploading content to KrownBraids, you grant us a worldwide,
          non-exclusive, royalty-free licence to host, reproduce, display,
          resize and promote that content for operating, advertising and
          marketing the Platform.
        </p>
        <p>
          This licence lasts while the content is available on the Platform
          and for a reasonable period afterwards where necessary for backups,
          records or previously published promotional materials.
        </p>
        <p>
          You confirm that you own or have permission to use all submitted
          materials.
        </p>
        <p>
          You must not upload copyrighted photographs, trademarks or branding
          without appropriate authorisation.
        </p>
      </>
    ),
  },
  {
    id: "data-protection",
    content: (
      <>
        <p>
          Suppliers may receive customer information necessary to process and
          fulfil orders.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>Use customer information only for legitimate order-related purposes.</li>
          <li>Protect customer information against unauthorised access.</li>
          <li>Not sell or disclose customer information unlawfully.</li>
          <li>
            Not use customer information for unrelated marketing without an
            appropriate lawful basis and any required permissions.
          </li>
          <li>Retain customer information only for as long as legally necessary.</li>
          <li>
            Comply with applicable data protection laws, including the UK GDPR
            and Data Protection Act 2018.
          </li>
        </ul>
        <p>
          Where required, suppliers must maintain appropriate technical and
          organisational security measures.
        </p>
        <p>
          If a supplier processes personal data on behalf of KrownBraids, the
          parties may need to enter into a separate data processing agreement
          setting out their respective responsibilities.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    content: (
      <>
        <p>
          KrownBraids may monitor supplier activity to protect customers and
          maintain marketplace standards.
        </p>
        <p>We may:</p>
        <ul>
          <li>Review supplier accounts and product listings.</li>
          <li>Request additional verification documents.</li>
          <li>Remove products that breach these Terms.</li>
          <li>Restrict access to certain Platform features.</li>
          <li>Suspend supplier accounts.</li>
          <li>Terminate supplier access.</li>
        </ul>
        <p>
          These actions may be taken where we reasonably believe a supplier
          has breached these Terms, violated applicable law, engaged in
          fraudulent activity or created a significant risk to customers or
          the Platform.
        </p>
        <p>
          Where reasonably possible, we will provide notice and an opportunity
          to address the issue. We may act immediately where necessary to
          protect customers, comply with the law or prevent harm.
        </p>
        <p>
          Termination does not remove obligations relating to outstanding
          orders, refunds, customer claims or other matters that arose before
          termination.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    content: (
      <>
        <p>
          Suppliers acknowledge that they are independently responsible for
          the products they advertise and sell.
        </p>
        <p>
          Nothing in these Terms excludes or limits liability that cannot
          legally be excluded or limited, including liability for fraud or
          fraudulent misrepresentation, or death or personal injury caused by
          negligence.
        </p>
        <p>
          Subject to the above and to the fullest extent permitted by law,
          KrownBraids is not responsible for:
        </p>
        <ul>
          <li>Product quality or suitability.</li>
          <li>Product defects or manufacturing issues.</li>
          <li>Incorrect product descriptions supplied by sellers.</li>
          <li>Supplier fulfilment failures.</li>
          <li>Supplier delivery arrangements.</li>
          <li>Supplier breaches of consumer protection or product safety laws.</li>
        </ul>
        <h3>Supplier indemnification</h3>
        <p>
          Suppliers agree to indemnify KrownBraids Ltd, its directors,
          employees and agents against reasonable losses, claims, liabilities,
          costs and expenses arising from:
        </p>
        <ul>
          <li>Products supplied by the supplier.</li>
          <li>Breaches of applicable laws.</li>
          <li>Breaches of these Terms.</li>
          <li>Intellectual property infringement.</li>
          <li>Supplier negligence or misconduct.</li>
          <li>Claims arising from the supplier&apos;s business operations.</li>
        </ul>
        <p>
          This indemnity applies only to the extent that the relevant claims
          or losses arise from the supplier&apos;s acts, omissions or breach of
          obligations, and is subject to applicable law.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    content: (
      <>
        <p>
          KrownBraids may update these Terms from time to time to reflect
          changes in our services, business operations, legal requirements or
          marketplace policies.
        </p>
        <p>
          Material changes will be communicated through the Platform or by
          email.
        </p>
        <p>
          Where required by law or the applicable agreement, suppliers will
          receive appropriate advance notice before changes take effect.
        </p>
        <p>
          Where continued use constitutes acceptance, we will make the updated
          Terms and their effective date available to suppliers. If you do not
          agree to material changes, you may stop using the Platform and cancel
          your subscription in accordance with these Terms.
        </p>
      </>
    ),
  },
  {
    id: "law",
    content: (
      <>
        <p>
          These Terms are governed by the laws of England and Wales.
        </p>
        <p>
          The courts of England and Wales will have jurisdiction over disputes
          arising from these Terms, subject to any mandatory legal rights or
          jurisdictional protections that apply.
        </p>
        <p>
          Before commencing legal proceedings, suppliers are encouraged to
          contact KrownBraids to attempt to resolve disputes informally.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    content: (
      <>
        <p>
          For questions, complaints or legal enquiries concerning these
          Supplier Terms, please contact us:
        </p>
        <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
          <p className="font-semibold text-neutral-900">KrownBraids Ltd</p>
          <p className="mt-3 text-sm text-neutral-600">
            Email: legal@krownbraids.com
          </p>
          <p className="mt-2 text-sm text-neutral-600">
            Registered office: [Registered office address]
          </p>
          <p className="mt-2 text-sm text-neutral-600">United Kingdom</p>
        </div>
      </>
    ),
  },
];

export default function TermsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <Link href="/" className="shrink-0">
            <Logo />
          </Link>

          <div className="hidden items-center gap-3 sm:flex">
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-sm text-neutral-600 hover:text-neutral-900"
              >
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="rounded-lg bg-neutral-900 text-sm text-white hover:bg-neutral-800">
                Start trial
              </Button>
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-neutral-700 hover:bg-neutral-100 sm:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-neutral-200 bg-white p-4 shadow-lg sm:hidden">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-4 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 block rounded-lg bg-neutral-900 px-4 py-3 text-center text-sm font-medium text-white"
            >
              Start trial
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* PAGE HERO */}
        <section className="relative overflow-hidden border-b border-neutral-200 bg-gradient-to-b from-amber-50/60 via-white to-white">
          <div className="bg-dot-grid absolute inset-0 opacity-30" aria-hidden />

          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-neutral-500 transition hover:text-neutral-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>

            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                <FileText className="h-3.5 w-3.5" />
                LEGAL DOCUMENTATION
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl md:text-6xl">
                Supplier Terms
                <span className="block text-neutral-500">
                  & Conditions.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                Our supplier agreement outlines the rules, responsibilities
                and expectations for selling through the KrownBraids Supplier
                Platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-neutral-500">
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Last updated: 28 November 2026
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  Supplier agreement
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT AREA */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">

            {/* DESKTOP TABLE OF CONTENTS */}
            <aside className="sticky top-28 hidden max-h-[calc(100vh-9rem)] overflow-y-auto lg:block">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-neutral-900">
                  On this page
                </h2>
                <span className="text-xs text-neutral-400">
                  21 sections
                </span>
              </div>

              <nav className="space-y-1 border-l border-neutral-200">
                {sections.map((section, index) => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={`group flex w-full items-start gap-3 border-l-2 py-2 pl-4 pr-2 text-left text-[12px] leading-relaxed transition ${
                      activeSection === section.id
                        ? "border-amber-600 bg-amber-50/60 font-semibold text-neutral-900"
                        : "border-transparent text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{section.title}</span>
                  </button>
                ))}
              </nav>

              <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <div className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-amber-700" />
                  <p className="text-xs font-semibold text-neutral-900">
                    Need clarification?
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                  Contact our team if you have questions about your supplier
                  obligations.
                </p>
                <a
                  href="mailto:legal@krownbraids.com"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 hover:text-amber-700"
                >
                  Contact legal team
                  <ChevronRight className="h-3 w-3" />
                </a>
              </div>
            </aside>

            {/* MOBILE TABLE OF CONTENTS */}
            <div className="lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 text-left shadow-sm"
              >
                <div>
                  <p className="text-sm font-semibold text-neutral-900">
                    Table of contents
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Browse all 21 sections
                  </p>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-neutral-500 transition ${
                    mobileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileMenuOpen && (
                <div className="mt-2 max-h-80 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2 shadow-lg">
                  {sections.map((section, index) => (
                    <button
                      key={section.id}
                      onClick={() => scrollToSection(section.id)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-neutral-600 transition hover:bg-amber-50 hover:text-neutral-900"
                    >
                      <span className="font-mono text-[10px] text-neutral-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* TERMS DOCUMENT */}
            <div className="min-w-0">
              <div className="mb-8 rounded-xl border border-neutral-200 bg-neutral-50/70 p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-900">
                      Important information for suppliers
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                      Please read these Terms carefully before registering or
                      selling through KrownBraids. They explain your
                      responsibilities regarding products, orders, payments,
                      customer information and compliance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-neutral-200">
                {sections.map((section, index) => {
                  const item = termsContent.find(
                    (content) => content.id === section.id
                  );

                  return (
                    <article
                      key={section.id}
                      id={section.id}
                      className="scroll-mt-28 py-9 first:pt-2"
                    >
                      <div className="mb-5 flex items-start gap-4">
                        <span className="mt-1 font-mono text-xs font-semibold text-amber-700">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h2 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
                            {section.title}
                          </h2>
                          <div className="mt-2 h-0.5 w-10 rounded-full bg-amber-500" />
                        </div>
                      </div>

                      <div className="terms-content pl-8 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                        {item?.content}
                      </div>

                      <button
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        className="ml-8 mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition hover:text-amber-700"
                      >
                        Back to top
                        <ArrowUp className="h-3 w-3" />
                      </button>
                    </article>
                  );
                })}
              </div>

              {/* ACCEPTANCE NOTE */}
              <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">
                      Thank you for being part of KrownBraids
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      We appreciate your interest in growing your supplier
                      business with us. By using the Supplier Platform, you
                      agree to comply with these Terms and help maintain a
                      reliable marketplace for all users.
                    </p>
                    <a
                      href="mailto:legal@krownbraids.com"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 transition hover:text-amber-700"
                    >
                      <Mail className="h-4 w-4" />
                      Contact our team
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-neutral-800 bg-neutral-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            <div className="sm:col-span-2 md:col-span-1">
              <Logo variant="light" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
                The complete platform for beauty product suppliers.
              </p>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold">Platform</h3>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li>
                  <Link href="/#features" className="hover:text-white">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="hover:text-white">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-white">
                    Get started
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold">Company</h3>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold">Legal</h3>
              <ul className="space-y-3 text-sm text-neutral-400">
                <li>
                  <Link href="/terms" className="text-white">
                    Supplier Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:text-white">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-neutral-800 pt-7 text-xs text-neutral-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>
            <p>Made for beauty suppliers.</p>
          </div>
        </div>
      </footer>

      {/* GLOBAL LEGAL CONTENT STYLES */}
      <style jsx global>{`
        .terms-content p {
          margin-bottom: 16px;
        }

        .terms-content p:last-child {
          margin-bottom: 0;
        }

        .terms-content ul {
          margin: 12px 0 20px;
          padding-left: 22px;
          list-style-type: disc;
        }

        .terms-content li {
          padding-left: 4px;
          margin-bottom: 8px;
        }

        .terms-content li::marker {
          color: #b7791f;
        }

        .terms-content h3 {
          margin-top: 24px;
          margin-bottom: 10px;
          font-size: 15px;
          font-weight: 600;
          color: #171717;
        }

        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
}
