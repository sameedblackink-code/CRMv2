import { prisma } from "@/lib/prisma";
import { LeadList } from "@/components/leads/lead-list";
import { CreateLeadDialog } from "@/components/leads/create-lead-dialog";
import { ImportLeadsDialog } from "@/components/leads/import-leads-dialog";
import { getLeadFormSuggestions } from "@/lib/actions/leads";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getScopeWhere, getEffectiveRole } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
    const session = await getServerSession(authOptions);
    const user = await prisma.user.findUnique({ where: { email: session?.user?.email || "" } });
    if (!user) return <div>Access Denied</div>;

    const effectiveRole = await getEffectiveRole(user);

    const [leads, organizations, suggestionsRes] = await Promise.all([
        prisma.lead.findMany({
            where: getScopeWhere(effectiveRole, user.id, (user as any).activeWorkspaceId),
            include: { 
                organization: { select: { id: true, name: true } },
                owner: { select: { id: true, name: true, email: true } },
                createdBy: { select: { id: true, name: true, email: true } }
            },
            orderBy: { createdAt: "desc" },
        }),
        prisma.organization.findMany({
            where: { workspaceId: (user as any).activeWorkspaceId },
            select: { id: true, name: true },
            orderBy: { name: "asc" }
        }),
        getLeadFormSuggestions()
    ]);

    const suggestions = suggestionsRes.success && suggestionsRes.data 
        ? suggestionsRes.data 
        : { services: [], sources: [] };


    return (
        <div className="space-y-6 flex flex-col h-full">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Leads</h1>
                    <p className="text-sm text-muted-foreground mt-1">Manage and track your incoming prospects.</p>
                </div>
                <div className="flex items-center gap-3">
                    <ImportLeadsDialog />
                    <CreateLeadDialog organizations={organizations as any} suggestions={suggestions} />
                </div>
            </div>
            <LeadList data={leads} organizations={organizations as any} suggestions={suggestions} />
        </div>
    );
}
