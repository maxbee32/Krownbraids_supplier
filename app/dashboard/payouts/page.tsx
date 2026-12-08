
"use client";

import { useState, type FormEvent } from "react";
import {
  BanknotesIcon,
  BuildingLibraryIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  ClockIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  PlusIcon,
  ArrowPathIcon,
  EyeIcon,
  EyeSlashIcon,
  CalendarDaysIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

type Country = "UK" | "GH" | "OTHER";

interface BankDetails {
  accountHolder: string;
  bankName: string;
  country: Country;
  currency: string;
  accountNumber: string;
  sortCode: string;
  branchName: string;
  swiftCode: string;
}

const initialBankDetails: BankDetails = {
  accountHolder: "",
  bankName: "",
  country: "UK",
  currency: "GBP",
  accountNumber: "",
  sortCode: "",
  branchName: "",
  swiftCode: "",
};

function formatCurrency(amount: number, currency = "GBP") {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-neutral-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
      />

      {hint && (
        <p className="mt-1.5 text-xs text-neutral-500">{hint}</p>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{title}</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
            {value}
          </h3>
          <p className="mt-1.5 text-xs text-neutral-500">{description}</p>
        </div>

        <div className="rounded-xl bg-neutral-100 p-3">
          <Icon className="h-5 w-5 text-neutral-700" />
        </div>
      </div>
    </div>
  );
}

export default function PayoutsPage() {
  const [bankDetails, setBankDetails] =
    useState<BankDetails>(initialBankDetails);

  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const [showBankForm, setShowBankForm] = useState(false);
  const [notice, setNotice] = useState("");

  const updateField = (field: keyof BankDetails, value: string) => {
    setBankDetails((previous) => ({
      ...previous,
      [field]: value,
    }));

    setNotice("");
  };

  const handleCountryChange = (country: Country) => {
    setBankDetails((previous) => ({
      ...previous,
      country,
      currency:
        country === "UK"
          ? "GBP"
          : country === "GH"
            ? "GHS"
            : previous.currency,
      sortCode: "",
      branchName: "",
      swiftCode: "",
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // UI only: connect this form to a secure backend payout endpoint
    // before collecting or saving real banking information.
    setNotice(
      "The payout form is ready, but secure backend integration is required before bank details can be saved."
    );
  };

  const countryLabel =
    bankDetails.country === "UK"
      ? "United Kingdom"
      : bankDetails.country === "GH"
        ? "Ghana"
        : "Other country";

  return (
    <div className="min-h-full bg-neutral-50">
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <span>Dashboard</span>
              <span>/</span>
              <span className="font-medium text-neutral-900">Payouts</span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              Payouts
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-neutral-500">
              Manage your payout account, monitor incoming payments and
              review your payout history.
            </p>
          </div>

          <button
            onClick={() => {
              setShowBankForm(true);
              setNotice("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add bank account
          </button>
        </div>

        {/* Information notice */}
        <div className="flex gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <InformationCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />

          <div>
            <p className="text-sm font-semibold text-blue-900">
              Manage your supplier payouts
            </p>
            <p className="mt-1 text-sm leading-6 text-blue-800">
              Add a verified bank account to receive payments from your
              KrownBraids sales. Your payout information should only be
              submitted through a secure, verified connection.
            </p>
          </div>
        </div>

        {/* Overview cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total paid out"
            value="—"
            description="Your completed payouts"
            icon={BanknotesIcon}
          />

          <StatCard
            title="Pending payouts"
            value="—"
            description="Awaiting processing"
            icon={ClockIcon}
          />

          <StatCard
            title="Next payout"
            value="—"
            description="Upcoming payout date"
            icon={CalendarDaysIcon}
          />

          <StatCard
            title="Payout status"
            value="Not configured"
            description="Bank account not connected"
            icon={BuildingLibraryIcon}
          />
        </div>

        {/* Bank account section */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-neutral-100 p-3">
                <BuildingLibraryIcon className="h-6 w-6 text-neutral-700" />
              </div>

              <div>
                <h2 className="font-semibold text-neutral-950">
                  Bank account details
                </h2>
                <p className="mt-1 text-sm text-neutral-500">
                  Your designated supplier payout account
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              Not connected
            </span>
          </div>

          <div className="p-5 sm:p-6">
            {!showBankForm ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="rounded-2xl bg-neutral-100 p-5">
                  <BuildingLibraryIcon className="h-9 w-9 text-neutral-400" />
                </div>

                <h3 className="mt-5 text-base font-semibold text-neutral-900">
                  No bank account added
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
                  You haven&apos;t connected a bank account for supplier
                  payouts yet. Add your account details to get started.
                </p>

                <button
                  onClick={() => setShowBankForm(true)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-50"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add bank account
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900">
                    Account information
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    Enter the details of the bank account you intend to use
                    for receiving supplier payouts.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <InputField
                    label="Account holder name"
                    value={bankDetails.accountHolder}
                    onChange={(v) => updateField("accountHolder", v)}
                    placeholder="Name registered with your bank"
                  />

                  <InputField
                    label="Bank name"
                    value={bankDetails.bankName}
                    onChange={(v) => updateField("bankName", v)}
                    placeholder="Enter your bank name"
                  />

                  {/* Country */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-700">
                      Bank country
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <select
                      value={bankDetails.country}
                      onChange={(e) =>
                        handleCountryChange(e.target.value as Country)
                      }
                      className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
                    >
                      <option value="UK">United Kingdom</option>
                      <option value="GH">Ghana</option>
                      <option value="OTHER">Other country</option>
                    </select>
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-700">
                      Payout currency
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <select
                      value={bankDetails.currency}
                      onChange={(e) =>
                        updateField("currency", e.target.value)
                      }
                      className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
                    >
                      <option value="GBP">GBP - British Pound</option>
                      <option value="GHS">GHS - Ghanaian Cedi</option>
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                    </select>
                  </div>

                  {/* Account number */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-neutral-700">
                      Account number
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <input
                        type={showAccountNumber ? "text" : "password"}
                        value={bankDetails.accountNumber}
                        onChange={(e) =>
                          updateField("accountNumber", e.target.value)
                        }
                        placeholder="Enter account number"
                        required
                        autoComplete="off"
                        className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 pr-12 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowAccountNumber(!showAccountNumber)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 hover:text-neutral-900"
                        aria-label={
                          showAccountNumber
                            ? "Hide account number"
                            : "Show account number"
                        }
                      >
                        {showAccountNumber ? (
                          <EyeSlashIcon className="h-5 w-5" />
                        ) : (
                          <EyeIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* UK fields */}
                  {bankDetails.country === "UK" && (
                    <InputField
                      label="Sort code"
                      value={bankDetails.sortCode}
                      onChange={(v) => updateField("sortCode", v)}
                      placeholder="00-00-00"
                      hint="Enter your six-digit UK sort code."
                    />
                  )}

                  {/* Ghana fields */}
                  {bankDetails.country === "GH" && (
                    <InputField
                      label="Bank branch"
                      value={bankDetails.branchName}
                      onChange={(v) => updateField("branchName", v)}
                      placeholder="Enter your bank branch"
                    />
                  )}

                  {/* International fields */}
                  {bankDetails.country === "OTHER" && (
                    <InputField
                      label="SWIFT / BIC code"
                      value={bankDetails.swiftCode}
                      onChange={(v) => updateField("swiftCode", v)}
                      placeholder="Enter SWIFT or BIC code"
                    />
                  )}
                </div>

                <div className="flex gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <LockClosedIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-neutral-500" />

                  <div>
                    <p className="text-sm font-semibold text-neutral-800">
                      Banking information security
                    </p>
                    <p className="mt-1 text-xs leading-5 text-neutral-500">
                      This form is currently a frontend prototype. Do not
                      submit real banking information until secure
                      server-side storage or a verified payout provider
                      has been integrated.
                    </p>
                  </div>
                </div>

                {notice && (
                  <div className="flex gap-2 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800">
                    <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0" />
                    <p>{notice}</p>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-neutral-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBankForm(false);
                      setBankDetails(initialBankDetails);
                      setNotice("");
                    }}
                    className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
                  >
                    <ShieldCheckIcon className="h-4 w-4" />
                    Save bank details
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Payout history */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-semibold text-neutral-950">
                Payout history
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Track payments sent to your bank account.
              </p>
            </div>

            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
              onClick={() => window.location.reload()}
            >
              <ArrowPathIcon className="h-4 w-4" />
              Refresh
            </button>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-neutral-50">
                <tr className="border-b border-neutral-100">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Payout reference
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Date
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Destination
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="rounded-2xl bg-neutral-100 p-4">
                        <BanknotesIcon className="h-8 w-8 text-neutral-400" />
                      </div>

                      <p className="mt-4 text-sm font-semibold text-neutral-900">
                        No payout history yet
                      </p>

                      <p className="mt-1 text-sm text-neutral-500">
                        Your completed and pending payouts will appear here
                        once payout processing is connected.
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mobile empty state */}
          <div className="px-5 py-10 text-center md:hidden">
            <BanknotesIcon className="mx-auto h-8 w-8 text-neutral-400" />
            <p className="mt-3 text-sm font-semibold text-neutral-900">
              No payout history yet
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Your payout records will appear here.
            </p>
          </div>
        </section>

        {/* Payout information */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-neutral-100 p-3">
                <CalendarDaysIcon className="h-5 w-5 text-neutral-700" />
              </div>

              <h3 className="font-semibold text-neutral-900">
                Payout schedule
              </h3>
            </div>

            <p className="mt-4 text-sm leading-6 text-neutral-500">
              Your payout schedule and processing times will be displayed
              here once the payment provider and payout configuration
              have been connected.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-neutral-100 p-3">
                <ShieldCheckIcon className="h-5 w-5 text-neutral-700" />
              </div>

              <h3 className="font-semibold text-neutral-900">
                Payout protection
              </h3>
            </div>

            <p className="mt-4 text-sm leading-6 text-neutral-500">
              Bank account verification, payout security checks and
              payment status tracking will be handled through the
              integrated payout system.
            </p>
          </div>
        </section>

        {/* Footer note */}
        <div className="flex items-start gap-2 border-t border-neutral-200 pt-5 text-xs leading-5 text-neutral-500">
          <InformationCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            Payout availability, processing times, fees and supported
            currencies depend on the payment provider and the supplier&apos;s
            bank country.
          </p>
        </div>
      </div>
    </div>
  );
}
