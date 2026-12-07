import path from "node:path";
import { fileURLToPath } from "node:url";
import { convert } from "html-to-text";
import nodemailer from "nodemailer";
import pug from "pug";

type Recipient = { name: string; email: string };

type EmailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

type Template =
  | "verifyEmail"
  | "passwordReset"
  | "welcome"
  | "passwordChanged"
  | "renewalReminder";

const isProduction = process.env.NODE_ENV === "production";

const TEMPLATES_DIR = fileURLToPath(
  new URL("../../views/email", import.meta.url),
);

const transporter = isProduction
  ? nodemailer.createTransport({
      host: process.env.SENDGRID_SERVER,
      port: 2525,
      auth: {
        user: process.env.SENDGRID_USERNAME,
        pass: process.env.SENDGRID_PASSWORD,
      },
    })
  : nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: EmailOptions): Promise<void> => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
  });
};

export const renderTemplate = (
  template: Template,
  locals: Record<string, unknown>,
): { html: string; text: string } => {
  const html = pug.renderFile(path.join(TEMPLATES_DIR, `${template}.pug`), {
    ...locals,
    clientUrl: process.env.CLIENT_URL,
    cache: isProduction,
  });

  const text = convert(html, {
    wordwrap: 80,
    selectors: [{ selector: "a", options: { hideLinkHrefIfSameAsText: true } }],
  });

  return { html, text };
};

const sendTemplate = (
  template: Template,
  subject: string,
  user: Recipient,
  locals: Record<string, unknown> = {},
) =>
  sendEmail({
    to: user.email,
    subject,
    ...renderTemplate(template, {
      ...locals,
      subject,
      firstName: user.name.split(" ")[0],
    }),
  });

export const sendVerificationEmail = (user: Recipient, url: string) =>
  sendTemplate("verifyEmail", "Verify your email", user, { url });

export const sendPasswordResetEmail = (user: Recipient, url: string) =>
  sendTemplate("passwordReset", "Reset your password", user, { url });

export const sendWelcomeEmail = (user: Recipient) =>
  sendTemplate("welcome", "Welcome to finance", user);

export const sendPasswordChangedEmail = (user: Recipient) =>
  sendTemplate("passwordChanged", "Your password was changed", user, {
    // Intl rejects timeZoneName alongside dateStyle/timeStyle, so the zone
    // label is added by hand.
    changedAt: `${new Intl.DateTimeFormat("en-GB", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(new Date())} UTC`,
  });

export type ReminderEmailItem = {
  name: string;
  amount: string;
  when: string;
  date: string;
  trialEnds: boolean;
};

export const sendReminderEmail = (
  user: Recipient,
  subject: string,
  items: ReminderEmailItem[],
) => sendTemplate("renewalReminder", subject, user, { items });
