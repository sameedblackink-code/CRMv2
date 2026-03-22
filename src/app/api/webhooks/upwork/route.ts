import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        let defaultAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
        if (!defaultAdmin) defaultAdmin = await prisma.user.findFirst();
        if (!defaultAdmin) throw new Error("No CRM user found.");

        const firstName = body.firstName || "Upwork";
        const lastName = body.lastName || "Client";
        const email = body.email;

        const newLead = await prisma.lead.create({
            data: {
                firstName,
                lastName,
                email: email || null,
                phone: body.phone || null,
                status: "NEW",
                source: "UPWORK",
                ownerId: defaultAdmin.id,
            },
        });

        await prisma.activity.create({
            data: {
                type: "NOTE",
                notes: `Upwork Project/Lead Captured.\nJob Title: ${body.jobTitle || 'N/A'}\nProposal Status: ${body.status || 'Sent'}\nBudget: ${body.budget || 'N/A'}`,
                leadId: newLead.id,
                userId: defaultAdmin.id,
            },
        });

        return NextResponse.json({ success: true, leadId: newLead.id }, { status: 201 });
    } catch (error: any) {
        console.error("Upwork Integration Error:", error.message);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
