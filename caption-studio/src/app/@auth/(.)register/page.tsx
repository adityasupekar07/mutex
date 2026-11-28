import AuthRouteGate from "@/components/AuthRouteGate";

export default function InterceptedRegisterPage() {
  return <AuthRouteGate mode="register" isModal />;
}
