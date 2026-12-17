
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createTicket } from "../actions";
import { Textarea } from "@/components/ui/textarea";

export default async function NovoChamadoPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-blue-200 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-stone-800"> Abrir novo chamado </h1>

        <p className="mt-2 text-stone-600"> Descreva o seu problema. </p>

        <form action={createTicket} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-medium text-stone-700"> Título </label>

            <input type="text" name="title"
              required
              minLength={3}
              maxLength={100}
              placeholder="Exemplo: O computador não liga"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-blue-600"/>
          </div>

          <div>
            <label className="mb-2 block font-medium text-stone-700"> Descrição  </label>

            <Textarea name="description" required
              minLength={5}
              rows={5}
              placeholder="Explique seu problema"
              className="w-full resize-none rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 outline-none focus:border-blue-600"/>
          </div>

          <div>
            <label className="mb-2 block font-medium text-stone-700"> Prioridade
            </label>

            <select name="priority" defaultValue="MEDIUM"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900">
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Média</option>
                <option value="HIGH">Alta</option>
            </select>
          </div>

          <div className="flex justify-end gap-3">
            <a href="/dashboard"
               className="rounded-lg border border-stone-300 px-5 py-2 text-stone-700 hover:bg-stone-100">
                Cancelar
            </a>

            <button type="submit"  className="rounded-lg bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800">
              Criar um chamado
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
