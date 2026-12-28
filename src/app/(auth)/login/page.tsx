"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient, clearCachedAuthToken } from "@/lib/auth-client";
import { loginSchema, type LoginInput } from "@/lib/validators";
import { getDashboardPathForRole } from "@/lib/utils";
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

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const oauthError = searchParams.get("error");

  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(() => {
    if (!oauthError) return null;
    if (oauthError === "unable_to_create_user") {
      return "Unable to create account with Google. Please try again or register with email.";
    }
    return "Google sign-in could not be completed. Please try again or use email & password.";
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    clearCachedAuthToken();

    try {
      const result = await authClient.signIn.email({
        email: values.email.toLowerCase(),
        password: values.password,
      });

      if (result.error) {
        const message =
          result.error.message || "Invalid email or password. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const userRole = (result.data?.user as Record<string, unknown> | undefined)
        ?.role as string | undefined;

      toast.success("Welcome back to EcoLoop!");

      const isAllowedCallbackForRole = (path: string, role?: string) => {
        if (!path.startsWith("/") || path.startsWith("//")) return false;
        if (path.startsWith("/admin")) return role === "admin";
        if (path.startsWith("/operator")) return role === "operator";
        if (path.startsWith("/dashboard")) return !role || role === "customer";
        return true;
      };

      const destination =
        callbackUrl && isAllowedCallbackForRole(callbackUrl, userRole)
          ? callbackUrl
          : getDashboardPathForRole(userRole);

      router.push(destination);
      router.refresh();
    } catch {
      const message = "Unable to sign in right now. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  };

  const handleGoogleSignIn = async () => {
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
          result.error.message || "Google sign-in is unavailable. Please try again.";
        setFormError(message);
        toast.error(message);
        setGoogleLoading(false);
      }
    } catch {
      setFormError("Could not start Google sign-in. Please try again.");
      toast.error("Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Left Brand Editorial Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#102A22] text-[#F5F1E8] p-10 xl:p-14 flex-col justify-between relative overflow-hidden border-r border-[#D8D2C5]/20">
        <div className="relative z-10">
          <BrandLogo variant="light" size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative z-10 space-y-6 my-auto py-10"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
            Member Dispatch Access
          </p>
          <h1 className="font-heading text-4xl xl:text-[44px] font-medium leading-[1.08] tracking-tight">
            Turn everyday waste into{" "}
            <span className="italic font-normal text-[#86EFAC]">verified</span>{" "}
            environmental impact.
          </h1>
          <p className="text-[#F5F1E8]/75 text-sm leading-relaxed max-w-md">
            Sign in to schedule doorstep pickups, follow real-time collection
            weighing, complete secure Stripe payments, and inspect audited
            recycling outcomes.
          </p>

          <div className="border-t border-[#F5F1E8]/15 divide-y divide-[#F5F1E8]/15 pt-2 max-w-md">
            {[
              {
                num: "01",
                title: "Verified Doorstep Collection",
                desc: "Assigned operators confirm schedule & actual weights.",
              },
              {
                num: "02",
                title: "Transparent Sorting Reports",
                desc: "Track exact recyclable vs. non-recyclable outcomes.",
              },
              {
                num: "03",
                title: "Role-Secured Dashboards",
                desc: "Dedicated portals for Customers, Operators & Admins.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-baseline gap-3.5 py-3.5"
              >
                <span className="font-mono text-[11px] text-[#C25934]">
                  {item.num}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#F5F1E8]">{item.title}</p>
                  <p className="text-xs text-[#F5F1E8]/65 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="relative z-10 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F5F1E8]/55">
          © {new Date().getFullYear()} EcoLoop Circular Co.
        </p>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-10 bg-[#F5F1E8]">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center">
            <BrandLogo size="lg" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-xl border border-[#D8D2C5] bg-[#FDFBF7] p-7 sm:p-9 shadow-[0_8px_28px_rgba(16,42,34,0.06)] space-y-6"
          >
            <div className="space-y-1.5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#C25934]">
                Welcome Back
              </p>
              <h2 className="font-heading text-3xl font-medium text-[#102A22]">
                Sign in to EcoLoop
              </h2>
              <p className="text-sm text-[#4C5E56]">
                Enter your credentials to access your dashboard.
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
              onClick={handleGoogleSignIn}
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-border" />
              <span className="bg-white px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                or email
              </span>
              <div className="w-full border-t border-border" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="pr-10"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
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

              <Button
                type="submit"
                size="lg"
                className="w-full mt-2"
                disabled={isSubmitting || googleLoading}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground pt-1">
              New to EcoLoop?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#16A34A] hover:underline"
              >
                Create a Customer account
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-[#0F3D2E]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
