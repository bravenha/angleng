import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/supabase/queries";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { isAdmin, user } = await verifyAdminSession();
  if (!isAdmin || !user) {
    redirect("/admin/login");
  }

  return <AdminShell userEmail={user.email ?? "Admin"}>{children}</AdminShell>;
}
