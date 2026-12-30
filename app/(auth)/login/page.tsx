import type { Metadata } from "next";

import { LoginForm } from "./login-form";

import { CenteredPage } from "@/components/centered-page";

export const metadata: Metadata = {
  title: "Sign in — Tautree",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <CenteredPage
      title="Sign in to Tautree"
      description="New here? The same steps create your account."
    >
      <LoginForm error={Boolean(error)} />
    </CenteredPage>
  );
}
