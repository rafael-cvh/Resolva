
"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function updateUserRole(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem alterar usuários.");
  }

  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");

  if (!["ADMIN", "TECHNICIAN", "REQUESTER"].includes(role)) {
    throw new Error("Perfil inválido.");
  }

  if (userId === session.user.id) {
    throw new Error("Você não pode alterar seu próprio perfil.");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/usuarios");
  redirect("/usuarios");
}
