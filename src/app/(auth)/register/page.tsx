"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient, clearCachedAuthToken } from "@/lib/auth-client";
import { registerSchema, type RegisterInput } from "@/lib/validators";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GoogleIcon() {
  return (
    <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F8F7] overflow-x-hidden">
      {/* Left Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#0B261E] text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(52,211,153,0.18),transparent_50%),radial-gradient(circle_at_85%_85%,rgba(16,185,129,0.14),transparent_48%)]"
        />

        <div className="relative z-10">
          <BrandLogo variant="light" size="lg" />
        </div>

        <div className="relative z-10 space-y-6 my-auto py-10 max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
            Customer Sign Up
          </span>
          <h1 className="font-heading text-4xl xl:text-[44px] font-medium leading-[1.06] tracking-tight">
            Smarter pickups for{" "}
            <span className="italic font-normal text-[#86EFAC]">cleaner</span>{" "}
            streets.
          </h1>
          <p className="text-white/75 text-sm leading-relaxed">
            Create your free Customer account in seconds and start tracking real
            doorstep recycling impact.
          </p>

          <ul className="space-y-3 pt-4 border-t border-white/12 text-sm text-white/85">
            {[
              "Book multiple waste streams at once",
              "Pay strictly for verified kg on-site",
              "Ask EcoBot AI for instant sorting tips",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/25 text-[#86EFAC]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/50">
          Operator accounts are created by Platform Administrators.
        </p>
      </aside>

      {/* Right Sign-Up Form */}
      <main className="lg:col-span-7 flex flex-col justify-center items-center px-3.5 py-6 sm:p-10 bg-[#F6F8F7] min-w-0 w-full">
        <div className="w-full max-w-md space-y-4 sm:space-y-6 min-w-0">
          <div className="lg:hidden flex justify-center">
            <BrandLogo size="md" />
          </div>

          <div className="rounded-2xl sm:rounded-3xl border border-[#E2EAE5] bg-white p-5 sm:p-9 shadow-[0_12px_40px_-12px_rgba(11,38,30,0.08)] space-y-4 sm:space-y-5 w-full min-w-0">
            <div className="space-y-1 sm:space-y-1.5 text-center sm:text-left">
              <span className="inline-flex rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 sm:px-3 py-0.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                New Member
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-medium text-[#0B261E] pt-0.5 sm:pt-1">
                Create Account
              </h2>
              <p className="text-xs sm:text-sm text-[#4B6358]">
                Start scheduling doorstep waste pickups today.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {formError}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full h-10.5 sm:h-12 rounded-xl border-[#D2DFD8] bg-white text-xs sm:text-sm text-[#0B261E] font-semibold hover:bg-[#F6F8F7]"
              disabled={googleLoading || isSubmitting}
              onClick={handleGoogleSignUp}
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            {/* Clean, single-line, seamless divider */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="h-px flex-1 bg-[#E2EAE5]" />
              <span className="shrink-0 whitespace-nowrap text-[10.5px] sm:text-xs font-medium uppercase tracking-wider text-[#4B6358]">
                or sign up with email
              </span>
              <span className="h-px flex-1 bg-[#E2EAE5]" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 sm:space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs sm:text-sm text-[#0B261E] font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  className="h-10 sm:h-11 rounded-xl bg-[#F6F8F7]/60 border-[#D2DFD8] focus:bg-white text-sm"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs sm:text-sm text-[#0B261E] font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  className="h-10 sm:h-11 rounded-xl bg-[#F6F8F7]/60 border-[#D2DFD8] focus:bg-white text-sm"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs sm:text-sm text-[#0B261E] font-medium">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 (555) 234-5678"
                  className="h-10 sm:h-11 rounded-xl bg-[#F6F8F7]/60 border-[#D2DFD8] focus:bg-white text-sm"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="password" className="text-xs sm:text-sm text-[#0B261E] font-medium">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Min. 8 chars"
                      className="h-10 sm:h-11 rounded-xl pr-10 bg-[#F6F8F7]/60 border-[#D2DFD8] focus:bg-white text-sm"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6358] hover:text-[#0B261E] cursor-pointer"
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

                <div className="space-y-1.5 min-w-0">
                  <Label htmlFor="confirmPassword" className="text-xs sm:text-sm text-[#0B261E] font-medium">
                    Confirm Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    className="h-10 sm:h-11 rounded-xl bg-[#F6F8F7]/60 border-[#D2DFD8] focus:bg-white text-sm"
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
                className="w-full h-10.5 sm:h-12 rounded-full text-sm font-semibold mt-1"
                disabled={isSubmitting || googleLoading}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>

            <p className="text-center text-xs sm:text-sm text-[#4B6358]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#15803D] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          <div className="flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-[#4B6358] hover:bg-white hover:text-[#0B261E] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
