
import { AuthCard } from "../../components/auth/AuthCard";
import { SignupForm } from "../../components/auth/SignupForm";

export const metadata = {
  title: "Create Account | KrownBraids Supplier",
  description:
    "Join KrownBraids and manage your beauty wholesale business from one place.",
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your supplier account"
      subtitle="A few details to get your wholesale business started."
      panel={{
        eyebrow: "KrownBraids Supplier Portal",
        title: "Your wholesale business, organised.",
        body:
          "Bring your products, inventory and wholesale orders together in one place. Build your presence and connect with beauty businesses.",
        features: [
          "Showcase your products with wholesale pricing",
          "Manage inventory and stock levels",
          "Receive and fulfil wholesale orders",
          "Connect with salons, spas and retailers",
        ],
      }}
    >
      <SignupForm />
    </AuthCard>
  );
}
