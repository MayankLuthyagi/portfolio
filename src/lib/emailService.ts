interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: { email: string; name: string };
}

/**
 * Send email using Brevo (formerly Sendinblue) API
 * @param to - Email recipient(s)
 * @param subject - Email subject
 * @param html - HTML content
 * @param from - Sender details (default: contact@mayankluthyagi.com)
 */
export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  try {
    const brevoApiKey = process.env.BREVO_API_KEY;

    if (!brevoApiKey) {
      throw new Error('BREVO_API_KEY is not configured in environment variables');
    }

    // Format recipients
    const recipients = Array.isArray(to)
      ? to.map(email => ({ email }))
      : [{ email: to }];

    // Default sender
    const sender = from || {
      email: 'contact@mayankluthyagi.com',
      name: 'Mayank Luthyagi'
    };

    // Brevo API request
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': brevoApiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: sender,
        to: recipients,
        subject: subject,
        htmlContent: html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Brevo API error:', data);
      throw new Error(data.message || 'Failed to send email via Brevo');
    }

    console.log('Email sent successfully via Brevo:', data.messageId);
    return { success: true, messageId: data.messageId };
  } catch (error: any) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message || 'Unknown error' };
  }
}

export function getBookingConfirmationEmail(
  name: string,
  meetingDate: string,
  meetingTime: string,
  meetLink: string,
  inquiryType: string,
  isAdmin = false,
  email?: string,
  contactNumber?: string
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
                <span class="label">Email:</span> <a href="mailto:${email}">${email}</a>
              </div>
              
              <div class="info-row">
                <span class="label">Contact Number:</span> <a href="tel:${contactNumber}">${contactNumber}</a>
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
