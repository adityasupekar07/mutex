import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
import ClientRedirect from "@/components/ClientRedirect";

async function AuthGateInner({
  mode,
  isModal,
}: {
  mode: "login" | "register";
  isModal?: boolean;
}) {
  const user = await getCurrentUser();
  if (user) {
    if (isModal) {
      return <ClientRedirect to="/dashboard" />;
    }
    redirect("/dashboard");
  }
  return <AuthForm mode={mode} isModal={isModal} />;
}

/**
 * Checks session state before showing login/register UI and redirects
 * authenticated users straight to `/dashboard`.
 */
export default function AuthRouteGate({
  mode,
  isModal = false,
}: {
  mode: "login" | "register";
  isModal?: boolean;
}) {
  return (
    <Suspense fallback={null}>
      <AuthGateInner mode={mode} isModal={isModal} />
    </Suspense>
  );
}
