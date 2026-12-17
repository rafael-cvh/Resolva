
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateUserRole } from "./actions";


export default async function UsuariosPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return (
    <main className="min-h-screen bg-blue-200 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-stone-800"> Gerenciar usuários </h1>

        <p className="mt-2 text-stone-600"> Consulte os usuários cadastrados no sistema.</p>

        <div className="mt-6 overflow-x-auto rounded-xl bg-white p-6">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-stone-700">
                <th className="p-3">Nome</th>
                <th className="p-3">E-mail</th>
                <th className="p-3">Função</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b text-stone-800">
                  <td className="p-3">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">
                  <form action={updateUserRole} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="userId" value={user.id} />
                        <select name="role" defaultValue={user.role}
                          className="rounded-lg border border-stone-300 p-2 text-stone-900">
                            <option value="REQUESTER">Cliente</option>
                            <option value="TECHNICIAN">Técnico</option>
                            <option value="ADMIN">Administrador</option>
                        </select>
                        <button type="submit"
                          className="rounded-lg bg-blue-700 px-3 py-2 text-white hover:bg-blue-800">
                          Salvar
                        </button>
                   </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <p className="py-6 text-center text-stone-600"> Nenhum usuário cadastrado. </p>
          )}
        </div>
      </div>
    </main>
  );
}
