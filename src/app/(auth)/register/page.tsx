"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient, clearCachedAuthToken } from "@/lib/auth-client";
import { registerSchema, type RegisterInput } from "@/lib/validators";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleIcon() {
  return (
    <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    clearCachedAuthToken();

    try {
      // Public registration ALWAYS creates a Customer account (enforced server-side)
      const result = await authClient.signUp.email({
        name: values.name,
        email: values.email.toLowerCase(),
        password: values.password,
        phone: values.phone,
      } as Parameters<typeof authClient.signUp.email>[0] & { phone: string });

      if (result.error) {
        const message =
          result.error.message || "Registration failed. Email may already be in use.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created! Welcome to EcoLoop.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      const message = "Unable to complete registration. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  };

  const handleGoogleSignUp = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/auth-redirect",
        errorCallbackURL: "/login?error=oauth",
      });
      if (result.error) {
        const message =
          result.error.message || "Google sign-up is unavailable right now.";
        setFormError(message);
        toast.error(message);
        setGoogleLoading(false);
      }
    } catch {
      setFormError("Could not start Google sign-up. Please try again.");
      toast.error("Could not start Google sign-up.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Left Editorial Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#102A22] text-[#F5F1E8] p-10 xl:p-14 flex-col justify-between border-r border-[#D8D2C5]/20">
        <BrandLogo variant="light" size="lg" showLivingReel />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6 my-auto py-10"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
            Customer Enrollment
          </p>
          <h1 className="font-heading text-4xl xl:text-[44px] font-medium leading-[1.08]">
            Smarter pickups for{" "}
            <span className="italic font-normal text-[#86EFAC]">cleaner</span>{" "}
            neighborhoods.
          </h1>
          <p className="text-[#F5F1E8]/75 text-sm leading-relaxed max-w-md">
            Create your free EcoLoop Customer account in seconds. Select waste
            categories, book flexible pickup slots, and pay strictly for actual
            verified weights.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-[#F5F1E8]/85 border-t border-[#F5F1E8]/15 pt-5">
            {[
              "Multi-category waste pickup in one request",
              "Transparent per-kilogram pricing with zero hidden fees",
              "Real-time status timeline & verified recycling summaries",
              "24/7 AI Recycling Assistant to guide proper sorting",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-[#86EFAC] shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#F5F1E8]/55">
          Operator accounts are provisioned directly by Platform Administrators.
        </p>
      </aside>

      {/* Right Registration Form */}
      <main className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-10 bg-[#F5F1E8]">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center">
            <BrandLogo size="lg" showLivingReel />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-xl border border-[#D8D2C5] bg-[#FDFBF7] p-7 sm:p-9 shadow-[0_8px_28px_rgba(16,42,34,0.06)] space-y-5"
          >
            <div className="space-y-1">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#C25934]">
                New Member
              </p>
              <h2 className="font-heading text-3xl font-medium text-[#102A22]">
                Create Customer Account
              </h2>
              <p className="text-sm text-[#4C5E56]">
                Join EcoLoop to start requesting smart waste pickups.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {formError}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={googleLoading || isSubmitting}
              onClick={handleGoogleSignUp}
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Sign up with Google
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-border" />
              <span className="bg-white px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                or register with email
              </span>
              <div className="w-full border-t border-border" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 (555) 234-5678"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Min. 8 chars"
                      className="pr-9"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-red-600">{errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    {...register("confirmPassword")}
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-600">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                variant="emerald"
                className="w-full mt-2"
                disabled={isSubmitting || googleLoading}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Customer Account"
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground pt-1">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#0F3D2E] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </motion.div>

          <p className="text-center text-xs text-muted-foreground">
            <Link href="/" className="hover:text-[#0F3D2E] hover:underline">
              ← Back to EcoLoop Home
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
