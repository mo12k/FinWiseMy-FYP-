import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {AdminShell} from "@/components/AdminShell";

export default async function ProtectedAdminLayout({children}: Readonly<{children: React.ReactNode}>){const store=await cookies();if(store.get("finwisemy_admin_demo")?.value!=="authorized")redirect("/admin/login");return <AdminShell>{children}</AdminShell>}
