"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getIntegrations() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return { error: "Unauthorized access." };

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });
        if (!user) return { error: "User not found." };

        const activeWorkspaceId = (user as any).activeWorkspaceId;
        if (!activeWorkspaceId) return { success: true, integrations: [] };

        const integrations = await prisma.integration.findMany({
            where: { workspaceId: activeWorkspaceId }
        });
        return { success: true, integrations };
    } catch (error: any) {
        console.error("Failed to fetch integrations:", error.message);
        return { error: "Failed to fetch integrations." };
    }
}

export async function saveIntegrationSettings(provider: string, data: { isActive: boolean; apiKey?: string; webhookSecret?: string }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) return { error: "Unauthorized access." };

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });
        if (!user || user.role !== "ADMIN") {
            return { error: "Unauthorized access. Only system admins can manage integrations." };
        }

        const activeWorkspaceId = (user as any).activeWorkspaceId;
        if (!activeWorkspaceId) return { error: "No active workspace selected." };

        const integration = await prisma.integration.upsert({
            where: {
                workspaceId_provider: {
                    workspaceId: activeWorkspaceId,
                    provider
                }
            },
            update: {
                isActive: data.isActive,
                apiKey: data.apiKey,
                webhookSecret: data.webhookSecret,
            },
            create: {
                provider,
                workspaceId: activeWorkspaceId,
                isActive: data.isActive,
                apiKey: data.apiKey,
                webhookSecret: data.webhookSecret,
            }
        });

        revalidatePath("/dashboard/settings");
        return { success: true, integration };
    } catch (error: any) {
        console.error("Failed to save integration settings:", error.message);
        return { error: "Failed to save integration settings." };
    }
}

export async function testMetaConnection(token: string) {
    if (!token) return { success: false, error: "Token is required." };
    try {
        const response = await fetch(`https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${token}`);
        const data = await response.json();

        if (data.error) {
            return { success: false, error: data.error.message };
        }

        return { success: true, name: data.name || `ID: ${data.id}` };
    } catch (e: any) {
        return { success: false, error: e.message || "Network error." };
    }
}
