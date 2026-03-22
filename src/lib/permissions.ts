import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role, Lead } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getUserSession() {
    return await getServerSession(authOptions);
}

export async function requireAuth() {
    const session = await getUserSession();
    if (!session?.user?.email) {
        throw new Error("Unauthorized");
    }
    return session.user;
}

export async function requireRole(allowedRoles: Role[]) {
    const user = await requireAuth() as any;
    if (!allowedRoles.includes(user.role as Role)) {
        throw new Error("Forbidden: Insufficient permissions");
    }
    return user;
}

export function hasPermission(userRole: string | undefined | null, allowedRoles: string[]) {
    if (!userRole) return false;
    return allowedRoles.includes(userRole);
}

/**
 * Checks if a user has permission to access/modify a specific record.
 * Admins and Managers can access everything.
 * Reps can only access their own records.
 */
export async function canAccessRecord(user: { id: string, role: string }, record: { ownerId: string }) {
    if (!user || !record) return false;
    if (user.role === "ADMIN" || user.role === "MANAGER") return true;
    return record.ownerId === user.id;
}

/**
 * Helper to fetch any record and verify access in one go
 */
export async function getVerifiedRecord(model: any, recordId: string, userId: string, userRole: string) {
    const record = await model.findUnique({ where: { id: recordId } });
    if (!record) throw new Error("Record not found");

    // Authorization logic
    if (userRole !== "ADMIN" && userRole !== "MANAGER" && record.ownerId !== userId) {
        throw new Error("Forbidden: You do not have permission to modify this record");
    }

    return record;
}


// Scoping helpers for database queries
export function getScopeWhere(userRole: string | undefined, userId: string, activeWorkspaceId?: string | null, userIdField: string = "ownerId") {
    const scope: any = {};
    if (activeWorkspaceId) {
        scope.workspaceId = activeWorkspaceId;
    }

    if (userRole === "ADMIN" || userRole === "MANAGER") {
        return scope;
    }

    // Reps can only see their own records
    scope[userIdField] = userId;
    return scope;
}

/**
 * Fetches the user's role for their active workspace.
 * Falls back to the user's global role if no workspace-specific role is found.
 */
export async function getEffectiveRole(user: any) {
    if (!user?.id) return "REP";

    const activeWorkspaceId = user.activeWorkspaceId;
    if (!activeWorkspaceId) return user.role;

    const membership = await (prisma as any).workspaceMember.findUnique({
        where: {
            workspaceId_userId: {
                workspaceId: activeWorkspaceId,
                userId: user.id
            }
        }
    });

    return membership?.role || user.role;
}

