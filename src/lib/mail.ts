import nodemailer from "nodemailer";

/**
 * Professional Mailer Configuration
 * 
 * To use this, add these to your .env:
 * EMAIL_SERVER_HOST=smtp.brevo.com (example)
 * EMAIL_SERVER_PORT=587
 * EMAIL_SERVER_USER=your_professional_id@service.com
 * EMAIL_SERVER_PASSWORD=your_api_key_or_password
 * EMAIL_FROM="DigiCRM <noreply@yourdomain.com>"
 */

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
  secure: process.env.EMAIL_SERVER_PORT === "465", // Use TLS if using port 465
});

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailParams) {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"DigiCRM" <noreply@crm.com>',
      to,
      subject,
      text: text || "Please view the HTML version of this email.",
      html,
    });

    console.log("Email sent successfully: %s", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending professional email:", error);
    return { success: false, error };
  }
}
