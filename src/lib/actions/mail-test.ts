"use server";

import { sendEmail } from "@/lib/mail";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function sendTestEmail() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return { success: false, error: "Not authenticated" };
  }

  const result = await sendEmail({
    to: session.user.email,
    subject: "🚀 DigiCRM Email Connection Success!",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 8px;">
        <h1 style="color: #10b981;">Connection successful!</h1>
        <p>Your professional Brevo SMTP relay is now correctly configured in <strong>DigiCRM</strong>.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 14px; color: #64748b;">This email was sent from <strong>${process.env.EMAIL_FROM}</strong> to verify your settings.</p>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 40px;">&copy; 2026 DigiCRM Automation. All rights reserved.</p>
      </div>
    `,
    text: "Your DigiCRM email connection is working perfectly! Sent via Brevo SMTP."
  });

  return result;
}
