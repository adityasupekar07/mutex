import AuthRouteGate from "@/components/AuthRouteGate";

export default function InterceptedLoginPage() {
  return <AuthRouteGate mode="login" isModal />;
}
