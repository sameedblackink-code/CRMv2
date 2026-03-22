"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Parser } from "json2csv";
import { Role } from "@prisma/client";

/**
 * Super Admin Export Action
 * Generates CSV data for Leads or Organizations
 * supports single workspace isolation or "all" workspaces
 */
export async function exportCrmData(type: "LEAD" | "ORGANIZATION", workspaceId?: string | "all") {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user || user.role !== "ADMIN") {
            throw new Error("Forbidden: Only Super Admins can export bulk data.");
        }

        const where: any = {};
        if (workspaceId && workspaceId !== "all") {
            where.workspaceId = workspaceId;
        }

        let data: any[] = [];
        let fields: string[] = [];

        if (type === "LEAD") {
            data = await prisma.lead.findMany({
                where,
                include: {
                    owner: { select: { name: true, email: true } },
                    workspace: { select: { name: true } },
                    organization: { select: { name: true } }
                },
                orderBy: { createdAt: "desc" }
            });

            // Format for CSV
            data = data.map(item => ({
                ID: item.id,
                FirstName: item.firstName,
                LastName: item.lastName,
                Email: item.email || "",
                Phone: item.phone || "",
                Location: item.location || "",
                Status: item.status,
                Owner: item.owner?.name || item.owner?.email,
                Workspace: item.workspace?.name || "Global",
                Organization: item.organization?.name || "",
                Source: item.source,
                CreatedAt: item.createdAt.toISOString()
            }));

            fields = ["ID", "FirstName", "LastName", "Email", "Phone", "Location", "Status", "Owner", "Workspace", "Organization", "Source", "CreatedAt"];
        } else {
            data = await prisma.organization.findMany({
                where,
                include: {
                    owner: { select: { name: true, email: true } },
                    workspace: { select: { name: true } }
                },
                orderBy: { createdAt: "desc" }
            });

            data = data.map(item => ({
                ID: item.id,
                Name: item.name,
                Website: item.website || "",
                Owner: item.owner?.name || item.owner?.email,
                Workspace: item.workspace?.name || "Global",
                CreatedAt: item.createdAt.toISOString()
            }));

            fields = ["ID", "Name", "Website", "Owner", "Workspace", "CreatedAt"];
        }

        if (data.length === 0) {
            return { success: true, csv: "", count: 0 };
        }

        const parser = new Parser({ fields });
        const csv = parser.parse(data);

        return { success: true, csv, count: data.length };
    } catch (error: any) {
        return { success: false, error: error.message || "Failed to export data" };
    }
}
