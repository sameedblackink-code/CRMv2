"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createAuditLog } from "./audit";

// Internal helper to verify session Workspace Admin
async function verifyWorkspaceAdmin(workspaceId: string) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) throw new Error("Unauthorized");

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) throw new Error("User not found");

    const membership = await prisma.workspaceMember.findUnique({
        where: {
            workspaceId_userId: {
                workspaceId,
                userId: user.id
            }
        }
    });

    if (!membership || membership.role !== "ADMIN") {
        throw new Error("Only Workspace Admins can manage custom fields.");
    }
    
    return user;
}

export async function getWorkspaceCustomFields(workspaceId: string) {
    try {
        await verifyWorkspaceAdmin(workspaceId);

        const servicesData = await prisma.lead.groupBy({
            by: ['service'],
            where: { OR: [{ workspaceId }, { workspaceId: null }] },
            _count: { service: true },
            orderBy: { service: 'asc' }
        });

        const sourcesData = await prisma.lead.groupBy({
            by: ['source'],
            where: { OR: [{ workspaceId }, { workspaceId: null }] },
            _count: { source: true },
            orderBy: { source: 'asc' }
        });

        return {
            success: true,
            data: {
                services: servicesData
                    .filter(s => s.service && s.service.trim() !== "")
                    .map(s => ({
                        value: s.service!,
                        count: s._count.service
                    })),
                sources: sourcesData
                    .filter(s => s.source && s.source.trim() !== "")
                    .map(s => ({
                        value: s.source!,
                        count: s._count.source
                    }))
            }
        };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to fetch custom fields." };
    }
}

export async function renameCustomField(workspaceId: string, type: "service" | "source", oldValue: string, newValue: string) {
    try {
        if (!newValue || newValue.trim() === "") throw new Error("New value cannot be empty.");
        const user = await verifyWorkspaceAdmin(workspaceId);

        let updatedCount = 0;
        
        if (type === "service") {
            const result = await prisma.lead.updateMany({
                where: { OR: [{ workspaceId }, { workspaceId: null }], service: oldValue },
                data: { service: newValue }
            });
            updatedCount = result.count;
        } else if (type === "source") {
            const result = await prisma.lead.updateMany({
                where: { OR: [{ workspaceId }, { workspaceId: null }], source: oldValue },
                data: { source: newValue }
            });
            updatedCount = result.count;
        }

        await createAuditLog({
            action: "UPDATE",
            entityType: type.toUpperCase(),
            details: `Admin ${user.email} renamed '${oldValue}' to '${newValue}' affecting ${updatedCount} records.`
        });

        return { success: true, count: updatedCount };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to rename custom field." };
    }
}

export async function deleteCustomField(workspaceId: string, type: "service" | "source", value: string) {
    try {
        const user = await verifyWorkspaceAdmin(workspaceId);
        let updatedCount = 0;
        
        if (type === "service") {
            const result = await prisma.lead.updateMany({
                where: { OR: [{ workspaceId }, { workspaceId: null }], service: value },
                data: { service: null }
            });
            updatedCount = result.count;
        } else if (type === "source") {
            const result = await prisma.lead.updateMany({
                where: { OR: [{ workspaceId }, { workspaceId: null }], source: value },
                data: { source: "MANUAL" }
            });
            updatedCount = result.count;
        }

        await createAuditLog({
            action: "DELETE",
            entityType: type.toUpperCase(),
            details: `Admin ${user.email} deleted Custom ${type === 'service' ? 'Service' : 'Source'} '${value}'. ${updatedCount} leads reverted to default/null.`
        });

        return { success: true, count: updatedCount };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to delete custom field." };
    }
}
