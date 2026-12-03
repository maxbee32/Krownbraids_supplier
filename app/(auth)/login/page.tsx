
import { Suspense } from "react";
import { AuthCard } from "../../components/auth/AuthCard";
import { LoginForm } from "../../components/auth/LoginForm";

export const metadata = {
  title: "Sign In | KrownBraids Supplier",
  description:
    "Sign in to your KrownBraids supplier portal to manage products, inventory and wholesale orders.",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your supplier account and continue growing your business."
      panel={{
        eyebrow: "KrownBraids Supplier Portal",
        title: "Everything in its right place.",
        body:
          "Your products, inventory, orders and buyer relationships — all organised in one place so you can focus on growing your wholesale business.",
        features: [
          "Monitor stock across your warehouses",
          "Manage wholesale orders and pricing",
          "Keep track of invoices and payments",
          "Stay connected with your buyers",
        ],
      }}
    >
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-neutral-200 border-t-neutral-950" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
