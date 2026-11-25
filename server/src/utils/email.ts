import nodemailer from "nodemailer";
import validator from "validator";

type Recipient = { name: string; email: string };

type EmailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

// Real mail only goes out in production; development uses the EMAIL_* inbox
// (e.g. Mailtrap) so tests never reach real users.
const transporter =
  process.env.NODE_ENV === "production"
    ? nodemailer.createTransport({
        host: process.env.SENDGRID_SERVER,
        port: 587,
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

const firstName = (name: string): string => name.split(" ")[0];

export const sendVerificationEmail = (user: Recipient, url: string) =>
  sendEmail({
    to: user.email,
    subject: "Verify your email",
    text: `Hi ${firstName(user.name)},\n\nConfirm your email to start using your finance account:\n${url}\n\nThis link expires in 24 hours. If you didn't sign up, you can ignore this email.`,
    html: `<p>Hi ${validator.escape(firstName(user.name))},</p>
<p>Confirm your email to start using your finance account:</p>
<p><a href="${url}">Verify my email</a></p>
<p>This link expires in 24 hours. If you didn't sign up, you can ignore this email.</p>`,
  });

export const sendPasswordResetEmail = (user: Recipient, url: string) =>
  sendEmail({
    to: user.email,
    subject: "Reset your password",
    text: `Hi ${firstName(user.name)},\n\nReset your password here:\n${url}\n\nThis link expires in 10 minutes. If you didn't ask for a reset, you can ignore this email.`,
    html: `<p>Hi ${validator.escape(firstName(user.name))},</p>
<p><a href="${url}">Reset my password</a></p>
<p>This link expires in 10 minutes. If you didn't ask for a reset, you can ignore this email.</p>`,
  });
