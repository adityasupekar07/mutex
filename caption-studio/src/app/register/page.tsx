
import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 py-12 text-white">
            <AuthForm mode="register" />
        </main>
    );
}
