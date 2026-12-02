/**
 * Email Notification Service for Contact Form Submissions
 * Supports Resend, SendGrid, and Development Fallback logging via native fetch.
 */

export const sendContactNotificationEmail = async ({
  name,
  email,
  subject,
  message,
  messageId,
  createdAt,
}) => {
  const provider = (process.env.EMAIL_PROVIDER || "console").toLowerCase();
  const apiKey = process.env.EMAIL_API_KEY;
  const toEmail = process.env.CONTACT_NOTIFICATION_EMAIL;
  const fromEmail = process.env.EMAIL_FROM || "Portfolio <onboarding@resend.dev>";

  const submissionDate = createdAt ? new Date(createdAt).toUTCString() : new Date().toUTCString();

  // Plain text email body
  const textBody = `
New Contact Inquiry Received via Vishal.dev:

From: ${name} (${email})
Subject: ${subject}
Date: ${submissionDate}
Message ID: ${messageId || "N/A"}

Message Body:
--------------------------------------------------
${message}
--------------------------------------------------

Review in Admin Dashboard: /admin/dashboard
`;

  // HTML email body (escaped)
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
  <div style="border-bottom: 2px solid #3b82f6; padding-bottom: 16px; margin-bottom: 20px;">
    <h2 style="color: #0f172a; margin: 0 0 4px 0;">New Contact Inquiry</h2>
    <span style="font-size: 12px; color: #64748b;">Received on ${escapeHtml(submissionDate)}</span>
  </div>
  
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
    <tr>
      <td style="padding: 8px 0; color: #64748b; font-size: 13px; width: 100px;"><strong>Sender:</strong></td>
      <td style="padding: 8px 0; color: #0f172a; font-size: 14px;">${escapeHtml(name)}</td>
    </tr>
    <tr>
      <td style="padding: 8px 0; color: #64748b; font-size: 13px;"><strong>Email:</strong></td>
      <td style="padding: 8px 0; color: #3b82f6; font-size: 14px;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td>
    </tr>
    <tr>
      <td style="padding: 8px 0; color: #64748b; font-size: 13px;"><strong>Subject:</strong></td>
      <td style="padding: 8px 0; color: #0f172a; font-size: 14px; font-weight: 600;">${escapeHtml(subject)}</td>
    </tr>
  </table>

  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
    <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #64748b; margin-bottom: 8px;">Message Content:</div>
    <div style="color: #334155; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</div>
  </div>

  <div style="font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 12px;">
    Message Reference: ${escapeHtml(String(messageId || ""))} • Vishal.dev Portfolio System
  </div>
</div>
`;

  // 1. Resend API Provider
  if (provider === "resend" && apiKey && toEmail) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio Inquiry] ${subject} - from ${name}`,
          text: textBody,
          html: htmlBody,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        return { success: false, error: `Resend error HTTP ${response.status}: ${errorData}` };
      }

      const data = await response.json();
      return { success: true, messageId: data.id };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  // 2. SendGrid API Provider
  if (provider === "sendgrid" && apiKey && toEmail) {
    try {
      const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: toEmail }] }],
          from: { email: fromEmail },
          reply_to: { email },
          subject: `[Portfolio Inquiry] ${subject} - from ${name}`,
          content: [
            { type: "text/plain", value: textBody },
            { type: "text/html", value: htmlBody },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        return { success: false, error: `SendGrid error HTTP ${response.status}: ${errorData}` };
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  // 3. Development / Console Fallback Mode
  console.log(`[Email Service Notice] Contact notification not sent; configure EMAIL_PROVIDER, EMAIL_API_KEY, and CONTACT_NOTIFICATION_EMAIL.`);
  return {
    success: false,
    warning: "Email provider not configured or operating in development console mode.",
  };
};

