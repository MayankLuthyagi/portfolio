import nodemailer from 'nodemailer';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

// Create transporter - Configure with your email service
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
    try {
        const info = await transporter.sendMail({
            from: `"Mayank Luthyagi" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html,
        });
        console.log('Email sent: %s', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending email:', error);
        return { success: false, error };
    }
}

export function getBookingConfirmationEmail(
    name: string,
    meetingDate: string,
    meetingTime: string,
    meetLink: string,
    inquiryType: string,
    isAdmin = false
) {
    const inquiryTypeLabels: { [key: string]: string } = {
        'personal-portfolio': 'Personal Portfolio',
        'business-portfolio': 'Business Portfolio',
        'saas-product': 'SaaS Product',
        'e-commerce': 'E-Commerce',
        'landing-page': 'Landing Page',
        'cloud-management': 'Cloud Management',
        'digital-marketing': 'Digital Marketing',
        'other': 'Other',
    };

    if (isAdmin) {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0f0f10; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 30px; background: #0f0f10; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .info-row { margin: 10px 0; padding: 10px; background: white; border-radius: 4px; }
            .label { font-weight: bold; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔔 New Booking Alert</h1>
            </div>
            <div class="content">
              <h2>New consultation request received!</h2>
              
              <div class="info-row">
                <span class="label">Client Name:</span> ${name}
              </div>
              
              <div class="info-row">
                <span class="label">Inquiry Type:</span> ${inquiryTypeLabels[inquiryType]}
              </div>
              
              <div class="info-row">
                <span class="label">Meeting Date:</span> ${meetingDate}
              </div>
              
              <div class="info-row">
                <span class="label">Meeting Time:</span> ${meetingTime}
              </div>
              
              <div style="text-align: center;">
                <a href="${meetLink}" class="button">Join Meeting</a>
              </div>
              
              <p style="margin-top: 30px; color: #666; font-size: 14px;">
                Meeting link: <a href="${meetLink}">${meetLink}</a>
              </p>
            </div>
          </div>
        </body>
      </html>
    `;
    } else {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0f0f10; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 30px; background: #0f0f10; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .info-row { margin: 10px 0; padding: 10px; background: white; border-radius: 4px; }
            .label { font-weight: bold; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Booking Confirmed</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>Thank you for booking a consultation call with me! I'm looking forward to discussing your project.</p>
              
              <div class="info-row">
                <span class="label">Inquiry Type:</span> ${inquiryTypeLabels[inquiryType]}
              </div>
              
              <div class="info-row">
                <span class="label">Scheduled Date:</span> ${meetingDate}
              </div>
              
              <div class="info-row">
                <span class="label">Scheduled Time:</span> ${meetingTime}
              </div>
              
              <div style="text-align: center;">
                <a href="${meetLink}" class="button">Join Meeting</a>
              </div>
              
              <p style="margin-top: 30px;">
                <strong>What to prepare:</strong><br>
                - Brief overview of your project requirements<br>
                - Any design references or examples you like<br>
                - Timeline and budget expectations
              </p>
              
              <p style="margin-top: 20px; color: #666; font-size: 14px;">
                Meeting link: <a href="${meetLink}">${meetLink}</a><br>
                Please join a few minutes early to test your audio and video.
              </p>
              
              <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>Mayank Luthyagi</strong><br>
                Full Stack Developer
              </p>
            </div>
          </div>
        </body>
      </html>
    `;
    }
}
