import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"CollabHub" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email error:', error.message);
  }
};

export const taskAssignedEmail = (userName, taskTitle, projectName) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 16px;">
    <div style="text-align: center; margin-bottom: 32px;">
      <h1 style="color: #6366f1; font-size: 28px; margin: 0;">CollabHub</h1>
    </div>
    <h2 style="color: #ffffff; margin-bottom: 16px;">You've been assigned a task! 📋</h2>
    <p style="color: #94a3b8; margin-bottom: 24px;">Hi ${userName},</p>
    <p style="color: #94a3b8;">You have been assigned a new task:</p>
    <div style="background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <p style="color: #ffffff; font-size: 18px; font-weight: bold; margin: 0 0 8px 0;">${taskTitle}</p>
      <p style="color: #6366f1; margin: 0;">Project: ${projectName}</p>
    </div>
    <p style="color: #94a3b8;">Log in to CollabHub to view and update this task.</p>
    <div style="text-align: center; margin-top: 32px;">
      <a href="${process.env.CLIENT_URL}" style="background: #6366f1; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        View Task
      </a>
    </div>
  </div>
`;

export const deadlineReminderEmail = (userName, taskTitle, dueDate, projectName) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 16px;">
    <div style="text-align: center; margin-bottom: 32px;">
      <h1 style="color: #6366f1; font-size: 28px; margin: 0;">CollabHub</h1>
    </div>
    <h2 style="color: #f59e0b; margin-bottom: 16px;">⚠️ Task Deadline Approaching!</h2>
    <p style="color: #94a3b8;">Hi ${userName},</p>
    <p style="color: #94a3b8;">A task assigned to you is due soon:</p>
    <div style="background: #1e293b; border: 1px solid #f59e0b44; border-radius: 12px; padding: 20px; margin: 24px 0;">
      <p style="color: #ffffff; font-size: 18px; font-weight: bold; margin: 0 0 8px 0;">${taskTitle}</p>
      <p style="color: #f59e0b; margin: 4px 0;">Due: ${new Date(dueDate).toLocaleDateString()}</p>
      <p style="color: #6366f1; margin: 0;">Project: ${projectName}</p>
    </div>
    <div style="text-align: center; margin-top: 32px;">
      <a href="${process.env.CLIENT_URL}" style="background: #f59e0b; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        View Task
      </a>
    </div>
  </div>
`;