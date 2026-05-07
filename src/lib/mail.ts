import nodemailer from "nodemailer";

type MailPayload = {
  to?: string;
  subject: string;
  text: string;
  html?: string;
};

type MailResult =
  | { status: "sent"; messageId: string }
  | { status: "skipped"; reason: string };

function getMailConfig() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM ?? user;

  if (!host || !user || !pass || !from) {
    return null;
  }

  return { host, port, user, pass, from };
}

export async function sendMail({
  to,
  subject,
  text,
  html,
}: MailPayload): Promise<MailResult> {
  const config = getMailConfig();

  if (!config) {
    return {
      status: "skipped",
      reason: "SMTP environment variables are not configured.",
    };
  }

  if (!to) {
    return {
      status: "skipped",
      reason: "Recipient email is missing.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const info = await transporter.sendMail({
    from: config.from,
    to,
    subject,
    text,
    html,
  });

  return { status: "sent", messageId: info.messageId };
}

export async function notifyAdmin(subject: string, text: string) {
  return sendMail({
    to: process.env.ADMIN_EMAIL,
    subject,
    text,
  });
}
