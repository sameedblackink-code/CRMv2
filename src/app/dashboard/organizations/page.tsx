import { prisma } from "@/lib/prisma";
import { OrganizationList } from "@/components/organizations/organization-list";
import { CreateOrgDialog } from "@/components/organizations/create-org-dialog";
import { ImportOrgsDialog } from "@/components/organizations/import-orgs-dialog";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getScopeWhere, getEffectiveRole } from "@/lib/permissions";
import { Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrganizationsPage() {
    const session = await getServerSession(authOptions);
    const user = await prisma.user.findUnique({ where: { email: session?.user?.email || "" } });
    if (!user) return <div>Access Denied</div>;

    const effectiveRole = await getEffectiveRole(user);

    const organizations = await prisma.organization.findMany({
        where: getScopeWhere(effectiveRole, user.id, (user as any).activeWorkspaceId),
        include: { leads: { orderBy: { createdAt: "desc" } } },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="space-y-6 flex flex-col h-full animate-in fade-in duration-500">
            <div className="flex items-center justify-between pb-2">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-muted-foreground" />
                        Organizations
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1 font-medium">
                        Manage company accounts and institutional profiles.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <ImportOrgsDialog />
                    <CreateOrgDialog />
                </div>
            </div>

            <OrganizationList data={organizations} />
        </div>
    );
}
