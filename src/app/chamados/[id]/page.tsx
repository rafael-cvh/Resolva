
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { deleteTicket, updateTicketStatus,   assignTechnician } from "../actions";

export default async function DetalhesChamadoPage({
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

  const ticket = await prisma.ticket.findFirst({
    where: {
      id,
      ...(session.user.role === "ADMIN"
        ? {}
        : session.user.role === "TECHNICIAN"
          ? { technicianId: session.user.id }
          : { requesterId: session.user.id }),
    },
  });

  if (!ticket) {
    notFound();
  }

  const technicians =
  session.user.role === "ADMIN"
    ? await prisma.user.findMany({
        where: { role: "TECHNICIAN" },
        orderBy: { name: "asc" },
      })
    : [];
    
  return (
    <main className="min-h-screen bg-blue-200 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8">
        <Link href="/chamados" className="text-stone-800 hover:underline">
           Voltar para chamados
        </Link>

        {(session.user.role === "ADMIN" ||
  (session.user.role === "REQUESTER" && ticket.status === "OPEN")) && (
  <Link href={`/chamados/${ticket.id}/editar`} 
   className="ml-4 rounded-lg bg-blue-700 px-4 py-2 text-white"> Editar chamado </Link>
)}
        <h1 className="mt-6 text-2xl font-bold text-stone-900"> {ticket.title} </h1>
        <p className="mt-6 font-semibold text-stone-900"> Descrição:</p>
        <p className="mt-2 text-stone-800">{ticket.description} </p>
        <p className="mt-5 font-semibold text-stone-900">Status:</p>
        <p className="text-stone-800" >
          {ticket.status === "OPEN"
            ? "Aberto"
            : ticket.status === "IN_PROGRESS"
              ? "Em andamento"
              : "Concluído"}
        </p>

        <p className="mt-5 font-semibold text-stone-900"> Prioridade: </p>
        <p className="text-stone-800">
          {ticket.priority === "LOW"
            ? "Baixa"
            : ticket.priority === "MEDIUM"
              ? "Média"
              : "Alta"}
        </p>

            {(session.user.role === "ADMIN" ||
  session.user.role === "TECHNICIAN") && (
  <form action={updateTicketStatus} className="mt-6">
    <input type="hidden" name="id" value={ticket.id} />

    <label className="font-semibold text-stone-900"> Alterar status: </label>

    <select name="status" defaultValue={ticket.status}
      className="mt-2 w-full rounded-lg border border-stone-300 p-3 text-stone-900" >
      <option value="OPEN">Aberto</option>
      <option value="IN_PROGRESS">Em andamento</option>
      <option value="COMPLETED">Concluído</option>
    </select>

    <button type="submit"  className="mt-3 rounded-lg bg-blue-700 px-5 py-2 text-white" >
      Atualizar status
    </button>
  </form>
)}
        {session.user.role === "ADMIN" && (
  <form action={assignTechnician} className="mt-6">
    <input type="hidden" name="id" value={ticket.id} />

    <label className="font-semibold text-stone-900">  Atribuir técnico </label>

    <select name="technicianId" required
      className="mt-2 w-full rounded-lg border border-stone-300 p-3 text-stone-900"
      defaultValue={ticket.technicianId ?? ""} >
      <option value="" disabled> Selecione um técnico </option>

      {technicians.map((technician) => (
        <option key={technician.id} value={technician.id}>
          {technician.name}
        </option>
      ))}
    </select>

    <button  type="submit" className="mt-3 rounded-lg bg-blue-700 px-5 py-2 text-white">
      Atribuir técnico
    </button>
  </form>
)}

        <p className="mt-5 font-semibold text-stone-900"> Data de criação: </p>
        <p className="text-stone-800"> {ticket.createdAt.toLocaleDateString("pt-BR")} </p>

        {(session.user.role === "ADMIN" ||
  (session.user.role === "REQUESTER" && ticket.status === "OPEN")) && (
  <form action={deleteTicket} className="mt-6">
    <input type="hidden" name="id" value={ticket.id} />

    <button type="submit" className="rounded-lg bg-red-600 px-5 py-2 text-white" >
      Excluir chamado
    </button>
  </form>
)}
      </div>
    </main>
  );
}