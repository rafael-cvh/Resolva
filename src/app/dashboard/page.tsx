
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }
  
const role = session.user.role ?? "REQUESTER";

const ticketWhere =
  role === "ADMIN"
    ? {}
    : role === "TECHNICIAN"
      ? { technicianId: session.user.id }
      : { requesterId: session.user.id };

const [openTickets, inProgressTickets, completedTickets] =
  await Promise.all([
    prisma.ticket.count({
      where: { ...ticketWhere, status: "OPEN" },
    }),
    prisma.ticket.count({
      where: { ...ticketWhere, status: "IN_PROGRESS" },
    }),
    prisma.ticket.count({
      where: { ...ticketWhere, status: "COMPLETED" },
    }),
  ]);

  const roleNames: Record<string, string> = {
    ADMIN: "Administrador",
    TECHNICIAN: "Técnico",
    REQUESTER: "Cliente",
  };

  return (
    <main className="min-h-screen bg-blue-200">
      <header className="border-b border-stone-200 bg-blue-700 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-white"> Resolva </h1>

             <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium leading-none text-white">
                {session.user.name}
              </p>
              <span className="mt-1 inline-block rounded-full bg-blue-800/80 px-2 py-0.5 text-xs text-blue-100">
                {roleNames[session.user.role ?? ""] ?? "Usuário"}
              </span>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-2xl font-bold text-stone-800">
          bem-vindo, {session.user.name}!
        </h2>

        <p className="mt-2 text-stone-600">Aqui você vai poder acompanhar seus chamados.</p>
    
         <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/chamados"
              className="rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800">
                 Ver chamados
            </Link>

        {role === "ADMIN" && (
            <Link href="/usuarios"
            className="rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800">
                Gerenciar usuários
            </Link>
        )}
        </div> 
    
        
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card  className="bg-white text-stone-900">
            <CardHeader>
              <CardTitle className="text-base text-stone-700">
                Chamados abertos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-black"> {openTickets} </p>
            </CardContent>
          </Card>

          <Card  className="bg-white text-stone-900">
            <CardHeader>
              <CardTitle className="text-base text-stone-700"> Em andamento </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-black">
                {inProgressTickets}
              </p>
            </CardContent>
          </Card>

          <Card  className="bg-white text-stone-900">
            <CardHeader>
              <CardTitle className="text-base text-stone-700"> Concluídos </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-black">
                {completedTickets}
              </p>
            </CardContent>
          </Card>
        </div>

      </section>
    </main>
  );
}
