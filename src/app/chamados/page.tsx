
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

const statusNames: Record<string, string> = {
  OPEN: "Aberto",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
};

const priorityNames: Record<string, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};

export default async function ChamadosPage({
  searchParams,
}: {
  searchParams: Promise<{
    title?: string;
    status?: string;
    priority?: string;
  }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role ?? "REQUESTER";
  const filters = await searchParams;

  const title = filters.title ?? "";

  const status = ["OPEN", "IN_PROGRESS", "COMPLETED"].includes(
    filters.status ?? ""
  )
    ? filters.status
    : undefined;

  const priority = ["LOW", "MEDIUM", "HIGH"].includes(
    filters.priority ?? ""
  )
    ? filters.priority
    : undefined;

  const tickets = await prisma.ticket.findMany({
    where: {
      ...(role === "ADMIN"
        ? {}
        : role === "TECHNICIAN"
          ? { technicianId: session.user.id }
          : { requesterId: session.user.id }),

      ...(title
        ? {
            title: {
              contains: title,
              mode: "insensitive",
            },
          }
        : {}),

      ...(status ? { status: status as "OPEN" | "IN_PROGRESS" | "COMPLETED" } : {}),
      ...(priority ? { priority: priority as "LOW" | "MEDIUM" | "HIGH" } : {}),
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-blue-200 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-800"> Chamados</h1>
            <p className="mt-2 text-stone-600"> Acompanhe os chamados pelo sistema. </p>
          </div>

          {role === "REQUESTER" && (
            <Link href="/chamados/novo"
              className="rounded-lg bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800">
              Criar chamado
            </Link>
          )}
        </div>

        <form method="GET" className="mb-6 grid gap-4 rounded-xl bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Título</label>
            <input type="text" name="title"
              defaultValue={title}
              placeholder="Buscar chamado"
              className="w-full rounded-lg border border-stone-300 p-2 text-stone-900"/>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> Status</label>
            <select name="status" defaultValue={status ?? ""}
              className="w-full rounded-lg border border-stone-300 p-2 text-stone-900" >
              <option value="">Todos</option>
              <option value="OPEN">Aberto</option>
              <option value="IN_PROGRESS">Em andamento</option>
              <option value="COMPLETED">Concluído</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700"> Prioridade</label>
            <select name="priority"
              defaultValue={priority ?? ""}
              className="w-full rounded-lg border border-stone-300 p-2 text-stone-900" >
              <option value="">Todas</option>
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Média</option>
              <option value="HIGH">Alta</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800">
              Filtrar
            </button>

            <Link href="/chamados"
              className="rounded-lg bg-stone-200 px-5 py-2 text-stone-800">
              Limpar
            </Link>
          </div>
        </form>

        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="text-stone-600"> Nenhum chamado foi encontrado.</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <div key={ticket.id} className="rounded-xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Link href={`/chamados/${ticket.id}`}
                      className="font-semibold text-lg text-stone-900">
                      {ticket.title}
                    </Link>

                    <p className="mt-2 text-stone-600">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="text-sm text-stone-600">
                  
                    <p> Prioridade: {priorityNames[ticket.priority]} </p>

                  <div className="flex items-center gap-2">
                    <span>Status:</span>
                    <Badge>{statusNames[ticket.status]}</Badge>
                  </div>
                  </div>
                </div>

                <p className="mt-4 text-xs text-stone-500">
                  Criado em:{" "}
                  {ticket.createdAt.toLocaleDateString("pt-BR")}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
