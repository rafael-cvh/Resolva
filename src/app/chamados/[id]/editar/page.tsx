
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { updateTicket } from "../../actions";

export default async function EditarChamadoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const role = session.user.role ?? "REQUESTER";

  const ticket = await prisma.ticket.findFirst({
    where: {
      id,
      ...(role === "ADMIN"
        ? {}
        : {
            requesterId: session.user.id,
            status: "OPEN",
          }),
    },
  });

  if (!ticket) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-blue-200 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8">
        <h1 className="text-2xl font-bold text-stone-900">
          Editar chamado
        </h1>
        <form action={updateTicket} className="mt-6 space-y-5">
          <input type="hidden" name="id" value={ticket.id}/>
          <div>
            <label className="font-semibold text-stone-900">
              Título
            </label>
            <input name="title" defaultValue={ticket.title}
              required
              minLength={3}
              className="mt-2 w-full rounded-lg border border-stone-300 p-3 text-stone-900"/>
          </div>

          <div>
            <label className="font-semibold text-stone-900"> Descrição </label>
            <textarea name="description" defaultValue={ticket.description}
              required
              minLength={5}
              rows={5}
              className="mt-2 w-full rounded-lg border border-stone-300 p-3 text-stone-900"/>
          </div>

          <div>
            <label className="font-semibold text-stone-900">
              Prioridade
            </label>
            <select name="priority" defaultValue={ticket.priority}
              className="mt-2 w-full rounded-lg border border-stone-300 p-3 text-stone-900">
                <option value="LOW">Baixa</option>
                <option value="MEDIUM">Média</option>
                <option value="HIGH">Alta</option>
            </select>
          </div>

          <div className="flex gap-3">
            <Link href={`/chamados/${ticket.id}`}
              className="rounded-lg bg-stone-200 px-5 py-2 text-stone-900"> Cancelar </Link>

            <button type="submit" className="rounded-lg bg-blue-700 px-5 py-2 text-white" >
                Salvar alterações
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
