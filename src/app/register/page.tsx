
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function CadastroPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (error) {
        setError(error.message || "Não foi possível realizar o cadastro.");
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setError("Ocorreu um erro ao realizar o cadastro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-blue-200 px-4 py-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-blue-700">Resolva</h1>

          <p className="mt-2 text-sm text-stone-500">Crie uma conta para acessar o sistema</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Nome</label>

            <input type="text" value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="Seu nome"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> E-mail</label>

            <input type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="seu email"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> Senha </label>

            <input type="password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="Minimo de 8 caracteres"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> Confirmar senha</label>

            <input type="password" value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-emerald-600"
              placeholder="Digite a senha novamente"/>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-blue-700 py-2.5 font-medium text-white transition hover:bg-blue-800 disabled:opacity-50">
            {loading ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Já possui uma conta?{" "}
          <Link href="/login" className="font-semibold text-blue-700 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
