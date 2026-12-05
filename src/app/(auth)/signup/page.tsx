"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupInput } from "@/validations";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

export default function SignupPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (values: SignupInput) => {
    setServerError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
          business_name: values.businessName,
        },
      },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    if (!data.session) {
      toast.success(
        "Check your email",
        "Confirm your address to finish creating your account."
      );
      router.push("/login");
      return;
    }

    toast.success("Account created!", "Let's set up your AI receptionist.");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-100">Create account</h1>
      <p className="mt-1 text-xs text-slate-500">
        Start answering every call in minutes.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          label="Your name"
          placeholder="Jordan Smith"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label="Business name"
          placeholder="Smith Auto Repair"
          autoComplete="organization"
          error={errors.businessName?.message}
          {...register("businessName")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@business.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {serverError && (
          <p className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {serverError}
          </p>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-400 hover:text-brand-500">
          Sign in
        </Link>
      </p>
    </div>
  );
}
