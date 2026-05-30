import nodemailer from 'nodemailer';
import { logger } from '../config/logger';

const transporter = nodemailer.createTransport({
  host: 'smtp.sendgrid.net',
  port: 587,
  auth: {
    user: 'apikey',
    pass: process.env.SENDGRID_API_KEY || ''
  }
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!process.env.SENDGRID_API_KEY) {
    logger.warn(`Email to ${to} suppressed because SENDGRID_API_KEY is not set. Subject: ${subject}`);
    return;
  }
  
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || 'noreply@algoforge.dev',
      to,
      subject,
      html
    });
    logger.info(`Email sent to ${to}`);
  } catch (error) {
    logger.error(`Failed to send email to ${to}`, error);
  }
};
