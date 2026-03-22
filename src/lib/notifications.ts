import { prisma } from "./prisma";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: parseInt(process.env.EMAIL_SERVER_PORT || "465"),
    secure: process.env.EMAIL_SERVER_PORT === "465",
    auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
    },
});

type NotificationType = "ASSIGNMENT" | "STATUS_CHANGE" | "DEAL_UPDATE";

interface NotificationOptions {
    userId: string;
    workspaceId?: string;
    title: string;
    message: string;
    type: NotificationType;
    link?: string;
    sendEmail?: boolean;
}

export async function createNotification(options: NotificationOptions) {
    const { userId, workspaceId, title, message, type, link, sendEmail = true } = options;

    try {
        // 1. Save to database
        const notification = await prisma.notification.create({
            data: {
                userId,
                workspaceId,
                title,
                message,
                type,
                link,
            },
            include: {
                user: true
            }
        });

        // 2. Send email if requested
        if (sendEmail && notification.user.email) {
            await transporter.sendMail({
                from: process.env.EMAIL_FROM || "DigiCRM <noreply@digicareproducts.com>",
                to: notification.user.email,
                subject: title,
                text: message,
                html: `
                    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                        <h2 style="color: #333;">${title}</h2>
                        <p style="font-size: 16px; color: #555;">${message}</p>
                        ${link ? `<a href="${process.env.NEXTAUTH_URL?.replace("/api/auth", "")}${link}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 10px;">View Details</a>` : ""}
                        <hr style="margin-top: 20px; border: 0; border-top: 1px solid #eee;" />
                        <p style="font-size: 12px; color: #999;">This is an automated notification from DigiCRM.</p>
                    </div>
                `,
            });
        }

        return notification;
    } catch (error) {
        console.error("Failed to create notification:", error);
        return null;
    }
}

export async function sendAssignmentNotification(lead: { id: string, firstName: string, lastName: string }, assignedUserId: string, workspaceId?: string) {
    const user = await prisma.user.findUnique({ where: { id: assignedUserId } });
    if (!user) return;

    await createNotification({
        userId: assignedUserId,
        workspaceId,
        title: "New Lead Assigned",
        message: `You have been assigned a new lead: ${lead.firstName} ${lead.lastName}`,
        type: "ASSIGNMENT",
        link: `/dashboard/leads/${lead.id}`,
    });
}

export async function sendLeadStatusNotification(lead: { id: string, firstName: string, lastName: string, ownerId: string }, status: string, workspaceId?: string) {
    await createNotification({
        userId: lead.ownerId,
        workspaceId,
        title: "Lead Status Updated",
        message: `Lead ${lead.firstName} ${lead.lastName} status has been updated to ${status}`,
        type: "STATUS_CHANGE",
        link: `/dashboard/leads/${lead.id}`,
    });
}

export async function sendDealStageNotification(deal: { id: string, title: string, ownerId: string }, stage: string, workspaceId?: string) {
    await createNotification({
        userId: deal.ownerId,
        workspaceId,
        title: "Deal Stage Updated",
        message: `Deal "${deal.title}" stage has been updated to ${stage}`,
        type: "DEAL_UPDATE",
        link: `/dashboard/deals/${deal.id}`,
    });
}
