
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setError(error.message || "E-mail ou senha incorretos.");
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setError("Ocorreu um erro ao realizar o login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-blue-100 px-4 py-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-700"> Resolva </h1>

          <p className="mt-2 text-sm text-stone-500"> Para continuar, entre na sua conta </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> E-mail </label>

            <Input type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="Seu email"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> Senha</label>

            <Input type="password"  value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="Sua senha"/>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

            <Button type="submit" disabled={loading}
                className="w-full rounded-lg bg-blue-700 py-2.5 font-medium text-white transition hover:bg-blue-800 disabled:opacity-50">
                {loading ? "Entrando..." : "Entrar"}
            </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Ainda não possui uma conta?{" "}
          <Link href="/register"
            className="font-semibold text-emerald-700 hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </main>
  );
}
