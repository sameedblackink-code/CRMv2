"use server";

import { prisma } from "@/lib/prisma";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createAuditLog } from "./audit";
import { getVerifiedRecord, getEffectiveRole } from "@/lib/permissions";
import { z } from "zod";
import { sendAssignmentNotification, sendLeadStatusNotification } from "@/lib/notifications";


const leadSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
    location: z.string().optional().or(z.literal("")),
    service: z.string().optional().or(z.literal("")),
    quotation: z.preprocess((val) => {
        if (typeof val === "string" && val.trim() === "") return 0;
        return Number(val);
    }, z.number()).optional().default(0),
    remarks: z.string().optional().or(z.literal("")),
    status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "CONVERTED"]),
    organizationId: z.string().optional().nullable(),
    notes: z.string().optional(),
    source: z.string().optional(),
    createdAt: z.string().optional()
});

export async function createLead(rawData: any) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");
        const data = leadSchema.parse(rawData);

        let finalOrgId = data.organizationId || null;
        if (finalOrgId && finalOrgId !== "none") {
            const existingOrg = await prisma.organization.findUnique({
                where: { id: finalOrgId }
            });
            if (!existingOrg) {
                // Not found as a valid ID, assume it's a typed string from CreatableCombobox
                const newOrg = await prisma.organization.create({
                    data: {
                        name: finalOrgId,
                        ownerId: user.id,
                        createdById: user.id,
                        workspaceId: (user as any).activeWorkspaceId || null
                    }
                });
                finalOrgId = newOrg.id;
            }
        } else if (finalOrgId === "none") {
            finalOrgId = null;
        }

        const newLead = await prisma.lead.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email || null,
                phone: data.phone || null,
                service: data.service || null,
                quotation: data.quotation || 0,
                remarks: data.remarks || null,
                location: data.location || null,
                status: data.status,
                organizationId: finalOrgId,
                ownerId: user.id,
                createdById: user.id,
                workspaceId: (user as any).activeWorkspaceId || null,
                source: data.source || "MANUAL",
                ...(data.createdAt && { createdAt: new Date(data.createdAt) })
            }
        });

        if (data.notes && data.notes.trim() !== "") {
            await prisma.activity.create({
                data: {
                    type: "NOTE",
                    notes: data.notes,
                    leadId: newLead.id,
                    userId: user.id,
                    workspaceId: (user as any).activeWorkspaceId || null
                }
            });
        }

        await createAuditLog({
            action: "CREATE",
            entityType: "LEAD",
            entityId: newLead.id,
            details: `Created lead: ${newLead.firstName} ${newLead.lastName}`
        });

        revalidatePath("/dashboard/leads");
        return { success: true, data: newLead };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to create lead" };
    }
}

export async function updateLead(id: string, rawData: any) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");

        const effectiveRole = await getEffectiveRole(user);
        const currentLead = await getVerifiedRecord(prisma.lead, id, user.id, effectiveRole);
        
        if (effectiveRole === "REP" && currentLead.createdById !== user.id) {
            throw new Error("Reps can only edit leads they originally created or imported.");
        }

        const data = leadSchema.partial().parse(rawData);

        // Handle new org creation from CreatableCombobox (same as createLead)
        let finalOrgId = data.organizationId !== undefined ? data.organizationId : undefined;
        if (finalOrgId && finalOrgId !== "none") {
            const existingOrg = await prisma.organization.findUnique({ where: { id: finalOrgId } });
            if (!existingOrg) {
                const newOrg = await prisma.organization.create({
                    data: {
                        name: finalOrgId,
                        ownerId: user.id,
                        createdById: user.id,
                        workspaceId: (user as any).activeWorkspaceId || null
                    }
                });
                finalOrgId = newOrg.id;
            }
        } else if (finalOrgId === "none") {
            finalOrgId = null as any;
        }

        const { createdAt, organizationId: _orgId, ...restData } = data;

        const updatedLead = await prisma.lead.update({
            where: { id },
            data: {
                ...restData,
                email: data.email || null,
                phone: data.phone || null,
                service: data.service || null,
                remarks: data.remarks || null,
                ...(finalOrgId !== undefined && { organizationId: finalOrgId }),
                ...(createdAt && { createdAt: new Date(createdAt) }),
            }
        });

        await createAuditLog({
            action: "UPDATE",
            entityType: "LEAD",
            entityId: updatedLead.id,
            details: `Updated lead: ${updatedLead.firstName} ${updatedLead.lastName}`
        });

        if (data.status && data.status !== currentLead.status) {
            await sendLeadStatusNotification(updatedLead, updatedLead.status, updatedLead.workspaceId || undefined);
        }

        revalidatePath("/dashboard/leads");
        return { success: true, data: updatedLead };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to update lead" };
    }
}

export async function deleteLead(id: string) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");

        const effectiveRole = await getEffectiveRole(user);
        const currentLead = await getVerifiedRecord(prisma.lead, id, user.id, effectiveRole);
        
        if (effectiveRole === "REP" && currentLead.createdById !== user.id) {
            throw new Error("Reps can only delete leads they originally created or imported.");
        }

        const deletedLead = await prisma.lead.delete({
            where: { id }
        });

        await createAuditLog({
            action: "DELETE",
            entityType: "LEAD",
            entityId: id,
            details: `Deleted lead: ${deletedLead.firstName} ${deletedLead.lastName}`
        });

        revalidatePath("/dashboard/leads");
        return { success: true, data: deletedLead };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to delete lead" };
    }
}


export async function importBulkLeads(leads: any[]) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) throw new Error("User not found");

        const formattedLeads = leads.map(lead => {
            let phoneStr = String(lead.phone || lead.Number || "").trim();
            if (phoneStr.toLowerCase().includes('e') && !isNaN(Number(phoneStr))) {
                phoneStr = Number(phoneStr).toLocaleString('fullwide', { useGrouping: false });
            }

            let qVal = lead.quotation || lead.Quotation || 0;
            if (typeof qVal === 'string') {
                qVal = parseFloat(qVal.replace(/[^0-9.]/g, '')) || 0;
            }

            let createdAtDate = new Date();
            const dateStr = lead.date || lead.Date || lead.createdAt || lead["Created At"] || lead["created at"];
            if (dateStr) {
                const parsedDate = new Date(dateStr);
                if (!isNaN(parsedDate.getTime())) {
                    createdAtDate = parsedDate;
                }
            }

            let resolvedSource = lead.source || lead.Source || lead.SOURCE || "IMPORT";
            if (typeof resolvedSource === 'string') {
                const upperSource = resolvedSource.toUpperCase().trim();
                if (upperSource === "META") resolvedSource = "META_ADS";
                else if (upperSource === "PPC") resolvedSource = "PPC";
                else if (upperSource === "SEO") resolvedSource = "SEO";
                else if (upperSource === "IMPORT") resolvedSource = "IMPORT";
                else if (upperSource === "MANUAL") resolvedSource = "MANUAL";
            }

            return {
                firstName: lead.firstName || lead["First Name"] || "Unknown",
                lastName: lead.lastName || lead["Last Name"] || "Unknown",
                email: lead.email || lead.Email || null,
                phone: phoneStr,
                service: lead.service || lead.Service || null,
                quotation: qVal,
                remarks: lead.remarks || lead.Remarks || null,
                status: ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED"].includes(lead.status || lead.Status) ? (lead.status || lead.Status) : "NEW",
                ownerId: user.id,
                createdById: user.id,
                workspaceId: (user as any).activeWorkspaceId || null,
                source: resolvedSource,
                createdAt: createdAtDate
            };
        });

        const result = await prisma.lead.createMany({
            data: formattedLeads,
            skipDuplicates: true
        });

        await createAuditLog({
            action: "BULK_IMPORT",
            entityType: "LEAD",
            details: `Imported ${result.count} leads via CSV`
        });

        revalidatePath("/dashboard/leads");
        return { success: true, count: result.count };
    } catch (error: unknown) {
        return { success: false, error: error instanceof Error ? error.message : "Failed to import leads" };
    }
}

export async function deleteLeads(ids: string[]) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");
        
        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");
        
        const effectiveRole = await getEffectiveRole(user);
        
        if (effectiveRole === "REP") {
            // First find which leads they are allowed to delete
            const leadsToDelete = await prisma.lead.findMany({
                where: { id: { in: ids }, createdById: user.id }
            });
            const validIds = leadsToDelete.map(l => l.id);
            if (validIds.length === 0) throw new Error("No authorized leads to delete.");
            ids = validIds;
        }

        // Delete activities first
        await prisma.activity.deleteMany({
            where: { leadId: { in: ids } }
        });

        const deleted = await prisma.lead.deleteMany({
            where: { id: { in: ids } }
        });

        await createAuditLog({
            action: "BULK_DELETE",
            entityType: "LEAD",
            details: `Deleted ${deleted.count} leads mapping to IDs: ${ids.slice(0, 5).join(", ")}${ids.length > 5 ? "..." : ""}`
        });

        revalidatePath("/dashboard/leads");
        return { success: true, count: deleted.count };
    } catch (error: unknown) {
        return { success: false, error: error instanceof Error ? error.message : "Failed to delete leads" };
    }
}

export async function assignLead(leadId: string, assignedUserId: string) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");

        const effectiveRole = await getEffectiveRole(user);
        if (effectiveRole === "REP") throw new Error("Not authorized to assign leads. Only managers and admins can reassign.");

        const assignedUser = await prisma.user.findUnique({ where: { id: assignedUserId } });
        if (!assignedUser) throw new Error("Assigned user not found");

        const updatedLead = await prisma.lead.update({
            where: { id: leadId },
            data: { ownerId: assignedUserId }
        });

        await createAuditLog({
            action: "ASSIGN",
            entityType: "LEAD",
            entityId: leadId,
            details: `Assigned lead ${updatedLead.firstName} ${updatedLead.lastName} to ${assignedUser.name || assignedUser.email}`
        });

        await sendAssignmentNotification(updatedLead, assignedUserId, updatedLead.workspaceId || undefined);

        revalidatePath("/dashboard/leads");
        return { success: true, data: updatedLead };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to assign lead" };
    }
}

export async function getLeadFormSuggestions() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");
        
        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user) throw new Error("User not found");

        const workspaceId = (user as any).activeWorkspaceId || null;
        
        const services = await prisma.lead.findMany({
            where: { workspaceId, service: { not: null } },
            select: { service: true },
            distinct: ['service']
        });
        
        const sources = await prisma.lead.findMany({
            where: { workspaceId, source: { not: "" } },
            select: { source: true },
            distinct: ['source']
        });

        return {
            success: true,
            data: {
                services: services.map(s => s.service!).filter(Boolean),
                sources: sources.map(s => s.source!).filter(Boolean)
            }
        };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to fetch suggestions" };
    }
}
