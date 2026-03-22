"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createAuditLog } from "./audit";
import { Role } from "@prisma/client";
import crypto from "crypto";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";

export async function updateUserSettings(data: {
    name?: string;
    email?: string;
}) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const updatedUser = await prisma.user.update({
            where: { email: session.user.email },
            data
        });

        await createAuditLog({
            action: "UPDATE_PROFILE",
            entityType: "USER",
            entityId: updatedUser.id,
            details: `User updated profile settings: ${Object.keys(data).join(", ")}`
        });

        revalidatePath("/dashboard/settings");
        return { success: true, user: updatedUser };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getUsers() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const currentUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { workspaceMemberships: true }
        });

        if (!currentUser) return [];

        // Find workspaces where user is ADMIN or MANAGER
        const managedWorkspaceIds = currentUser.workspaceMemberships
            .filter(m => m.role === "ADMIN" || m.role === "MANAGER")
            .map(m => m.workspaceId);

        if (managedWorkspaceIds.length === 0) {
            return [currentUser]; // Normal reps only see themselves in settings
        }

        // Return users who are members of those workspaces
        return await prisma.user.findMany({
            where: {
                workspaceMemberships: {
                    some: {
                        workspaceId: { in: managedWorkspaceIds }
                    }
                }
            },
            include: { workspaceMemberships: true },
            orderBy: { createdAt: "desc" }
        });
    } catch (error) {
        return [];
    }
}

export async function createUser(data: {
    name?: string;
    email: string;
    workspaceAssignments?: { workspaceId: string, role: "ADMIN" | "MANAGER" | "REP" }[];
}) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const currentUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { workspaceMemberships: true }
        });

        if (!currentUser) throw new Error("Unauthorized");

        const { workspaceAssignments, ...userDetails } = data;

        // Ensure current user is an ADMIN in all assigned workspaces
        if (workspaceAssignments && workspaceAssignments.length > 0) {
            for (const wa of workspaceAssignments) {
                const membership = currentUser.workspaceMemberships.find(m => m.workspaceId === wa.workspaceId);
                if (!membership || membership.role !== "ADMIN") {
                    throw new Error("Forbidden: You can only assign users to workspaces where you are an Admin.");
                }
            }
        }

        const newUser = await prisma.user.create({
            data: {
                ...userDetails,
                role: "REP", // Global role defaults to basic access

                activeWorkspaceId: workspaceAssignments && workspaceAssignments.length > 0
                    ? workspaceAssignments[0].workspaceId
                    : null
            }
        });

        // Handle workspace assignments
        if (workspaceAssignments && workspaceAssignments.length > 0) {
            await prisma.workspaceMember.createMany({
                data: workspaceAssignments.map(wa => ({
                    userId: newUser.id,
                    workspaceId: wa.workspaceId,
                    role: wa.role as Role
                }))
            });
        }

        await createAuditLog({
            action: "CREATE_USER",
            entityType: "USER",
            entityId: newUser.id,
            details: `Workspace Admin created user: ${newUser?.name || newUser.email} (${newUser.email}). Assigned to ${workspaceAssignments?.length || 0} workspaces.`
        });

        // 1. Generate unique token for them to set up their password
        const token = crypto.randomBytes(32).toString('hex');


        // Delete any existing tokens for this email
        await prisma.verificationToken.deleteMany({
            where: { identifier: newUser.email as string }
        });

        // Save token to DB via VerificationToken
        await prisma.verificationToken.create({
            data: {
                identifier: newUser.email as string,
                token: token,
                expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3) // 3 days expiry
            }
        });

        // 2. Send an invitation email to the user
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_SERVER_HOST,
            port: Number(process.env.EMAIL_SERVER_PORT),
            secure: Number(process.env.EMAIL_SERVER_PORT) === 465, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_SERVER_USER,
                pass: process.env.EMAIL_SERVER_PASSWORD,
            },
        });

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://digicareproducts.com/digicrm";
        const baseUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;
        const setupUrl = `${baseUrl}/auth/setup?email=${encodeURIComponent(newUser.email as string)}&token=${token}`;

        const mailOptions = {
            from: process.env.EMAIL_FROM || "DigiCRM <noreply@digicareproducts.com>",
            to: newUser.email as string,
            subject: "You have been invited to DigiCRM Workspace",
            html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #006552; margin: 0; font-size: 24px;">Welcome to DigiCRM!</h2>
                </div>
                <p style="font-size: 16px; color: #333;">Hello,</p>
                <p style="font-size: 16px; color: #333; line-height: 1.5;">
                    You have been invited by an Administrator to join the DigiCRM workspace. You have been assigned the role of <strong>${newUser.role}</strong>.
                </p>
                <p style="font-size: 16px; color: #333; line-height: 1.5;">
                    Please click the button below to set up your account (Name and Password) and gain access to the system.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${setupUrl}" style="background-color: #006552; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">Complete Setup</a>
                </div>
                <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
                <p style="color: #777; font-size: 12px; text-align: center;">
                    If you did not expect this invitation, you can simply ignore this email.<br>
                    Please contact your administrator if you have any questions.
                </p>
            </div>
            `,
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (emailError: any) {
            console.error("Failed to send invitation email:", emailError);
        }

        revalidatePath("/dashboard/settings");
        return { success: true, user: newUser };
    } catch (error: any) {
        if (error.code === 'P2002') return { success: false, error: "A user with this email already exists" };
        return { success: false, error: error.message };
    }
}

export async function deleteUser(id: string) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const currentUser = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (currentUser?.role !== "ADMIN") throw new Error("Forbidden");
        if (currentUser.id === id) throw new Error("You cannot delete your own account");

        const targetUser = await prisma.user.findUnique({ where: { id } });
        // Safety check to prevent altering the Super Admin
        if (targetUser?.email === (process.env.SUPER_ADMIN_EMAIL || "admin@crm.com")) {
            throw new Error("Cannot delete the Super Admin.");
        }

        const deletedUser = await prisma.user.delete({
            where: { id }
        });

        await createAuditLog({
            action: "DELETE_USER",
            entityType: "USER",
            entityId: id,
            details: `Admin deleted user: ${deletedUser.name} (${deletedUser.email})`
        });

        revalidatePath("/dashboard/settings");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function updateUserRole(id: string, role: "ADMIN" | "MANAGER" | "REP") {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) throw new Error("Unauthorized");

        const currentUser = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (currentUser?.role !== "ADMIN") throw new Error("Forbidden: Only Admins can modify roles");
        if (currentUser.id === id) throw new Error("You cannot change your own role to prevent lockout");

        const targetUser = await prisma.user.findUnique({ where: { id } });
        if (targetUser?.email === (process.env.SUPER_ADMIN_EMAIL || "admin@crm.com")) {
            throw new Error("Cannot modify the role of the Super Admin.");
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { role: role as Role }
        });

        await createAuditLog({
            action: "UPDATE_USER_ROLE",
            entityType: "USER",
            entityId: id,
            details: `Admin updated user ${updatedUser.email} role to ${role}`
        });

        revalidatePath("/dashboard/settings");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

// ---- CUSTOM AUTH FLOW ACTIONS ----

export async function completeUserSetup(data: { email: string, token: string, name: string, password: string }) {
    try {
        // Find token
        const verify = await prisma.verificationToken.findFirst({
            where: { identifier: data.email, token: data.token }
        });

        if (!verify) throw new Error("Invalid or expired sign-up link.");
        if (verify.expires < new Date()) throw new Error("Sign-up link has expired. Ask admin for a new one.");

        // Hash new password
        const hashedPassword = await bcrypt.hash(data.password, 10);

        const updatedUser = await prisma.user.update({
            where: { email: data.email },
            data: {
                name: data.name,
                password: hashedPassword,
                emailVerified: new Date()
            }
        });

        // Clear token
        await prisma.verificationToken.deleteMany({
            where: { identifier: data.email }
        });

        await createAuditLog({
            action: "USER_SETUP",
            entityType: "USER",
            entityId: updatedUser.id,
            details: `User completed initial setup`
        });

        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function requestPasswordReset(email: string) {
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            // we return success even if user not found for security purposes
            return { success: true };
        }

        const token = crypto.randomBytes(32).toString('hex');

        await prisma.verificationToken.deleteMany({ where: { identifier: email } });
        await prisma.verificationToken.create({
            data: {
                identifier: email,
                token: token,
                expires: new Date(Date.now() + 1000 * 60 * 60 * 24) // 24 hours
            }
        });

        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_SERVER_HOST,
            port: Number(process.env.EMAIL_SERVER_PORT),
            secure: Number(process.env.EMAIL_SERVER_PORT) === 465,
            auth: {
                user: process.env.EMAIL_SERVER_USER,
                pass: process.env.EMAIL_SERVER_PASSWORD,
            },
        });

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://digicareproducts.com/digicrm";
        const baseUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;
        const resetUrl = `${baseUrl}/auth/reset-password?email=${encodeURIComponent(email)}&token=${token}`;

        // Option 1: Handle Super Admin Recovery via Secondary Email
        const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || "admin@crm.com";
        const recoveryTarget = (email.toLowerCase() === superAdminEmail.toLowerCase())
            ? (process.env.RECOVERY_EMAIL || email)
            : email;

        const mailOptions = {
            from: process.env.EMAIL_FROM || "DigiCRM <noreply@digicareproducts.com>",
            to: recoveryTarget as string,
            subject: email.toLowerCase() === superAdminEmail.toLowerCase() ? "⚠️ Super Admin Password Reset" : "Password Reset Request",
            html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 10px;">
                <h2 style="color: #006552; margin-top: 0;">Reset Your Password</h2>
                <p>We received a request to reset your password for DigiCRM Workspace.</p>
                ${email.toLowerCase() === superAdminEmail.toLowerCase() ? `<p><strong>Note:</strong> This is a recovery request for the Super Admin account (${email}).</p>` : ''}
                <div style="margin: 30px 0;">
                    <a href="${resetUrl}" style="background-color: #006552; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
                </div>
                <p style="color: #777; font-size: 12px;">If you didn't request this, you can safely ignore this email.</p>
            </div>
            `,
        };

        try { await transporter.sendMail(mailOptions); } catch (e) { console.error("Email failed to send", e); }

        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function resetPassword(data: { email: string, token: string, password: string }) {
    try {
        const verify = await prisma.verificationToken.findFirst({
            where: { identifier: data.email, token: data.token }
        });

        if (!verify) throw new Error("Invalid or expired password reset link.");
        if (verify.expires < new Date()) throw new Error("Password reset link has expired.");

        const hashedPassword = await bcrypt.hash(data.password, 10);

        await prisma.user.update({
            where: { email: data.email },
            data: { password: hashedPassword }
        });

        await prisma.verificationToken.deleteMany({
            where: { identifier: data.email }
        });

        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
