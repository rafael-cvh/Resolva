
"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createTicket(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priority = String(formData.get("priority") ?? "MEDIUM");

  if (title.length < 3 || description.length < 5) {
    throw new Error("Preencha corretamente os campos do chamado.");
  }

  if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
    throw new Error("Prioridade inválida.");
  }

  await prisma.ticket.create({
    data: {
      title,
      description,
      priority: priority as "LOW" | "MEDIUM" | "HIGH",
      requesterId: session.user.id,
    },
  });

  revalidatePath("/chamados");
  redirect("/chamados");
}

export async function updateTicket(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priority = String(formData.get("priority") ?? "");

  if (title.length < 3 || description.length < 5) {
    throw new Error("Preencha corretamente os campos.");
  }

  if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
    throw new Error("Prioridade inválida.");
  }

  const role = session.user.role ?? "REQUESTER";

  const ticket = await prisma.ticket.findFirst({
    where: {
      id,
      ...(role === "ADMIN"
        ? {}
        : role === "REQUESTER"
          ? {
              requesterId: session.user.id,
              status: "OPEN",
            }
          : { id: "ticket-nao-encontrado" }),
    },
  });

  if (!ticket) {
    throw new Error("Chamado não encontrado ou sem permissão.");
  }

  await prisma.ticket.update({
    where: { id },
    data: {
      title,
      description,
      priority: priority as "LOW" | "MEDIUM" | "HIGH",
    },
  });

  revalidatePath("/chamados");
  revalidatePath(`/chamados/${id}`);
  redirect(`/chamados/${id}`);
}


export async function deleteTicket(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const id = String(formData.get("id") ?? "");
  const role = session.user.role ?? "REQUESTER";

  const ticket = await prisma.ticket.findFirst({
    where: {
      id,
      ...(role === "ADMIN"
        ? {}
        : role === "REQUESTER"
          ? {
              requesterId: session.user.id,
              status: "OPEN",
            }
          : { id: "ticket-nao-encontrado" }),
    },
  });

  if (!ticket) {
    throw new Error("Chamado não encontrado ou sem permissão.");
  }

  await prisma.ticket.delete({
    where: { id },
  });

  revalidatePath("/chamados");
  redirect("/chamados");
}

export async function updateTicketStatus(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const role = session.user.role ?? "REQUESTER";

  if (!["OPEN", "IN_PROGRESS", "COMPLETED"].includes(status)) {
    throw new Error("Status inválido.");
  }

  if (role !== "ADMIN" && role !== "TECHNICIAN") {
    throw new Error("Você não tem permissão para alterar o status.");
  }

  const ticket = await prisma.ticket.findFirst({
    where: {
      id,
      ...(role === "TECHNICIAN"
        ? { technicianId: session.user.id }
        : {}),
    },
  });

  if (!ticket) {
    throw new Error("Chamado não encontrado ou sem permissão.");
  }

  await prisma.ticket.update({
    where: { id },
    data: {
      status: status as "OPEN" | "IN_PROGRESS" | "COMPLETED",
    },
  });

  revalidatePath("/chamados");
  revalidatePath(`/chamados/${id}`);
  redirect(`/chamados/${id}`);
}

export async function assignTechnician(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem atribuir técnicos.");
  }

  const id = String(formData.get("id") ?? "");
  const technicianId = String(formData.get("technicianId") ?? "");

  const technician = await prisma.user.findFirst({
    where: {
      id: technicianId,
      role: "TECHNICIAN",
    },
  });

  if (!technician) {
    throw new Error("Técnico não encontrado.");
  }

  await prisma.ticket.update({
    where: { id },
    data: {
      technicianId: technician.id,
    },
  });

  revalidatePath("/chamados");
  revalidatePath(`/chamados/${id}`);
  redirect(`/chamados/${id}`);
}