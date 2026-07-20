import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../lib/db';
import { sendEmail } from '../../../lib/services/emailService';
import { ObjectId } from 'mongodb';
import { requireAdminSession, unauthorizedResponse } from '@/src/lib/apiSecurity';
import { rateLimitRequest } from '@/src/lib/rateLimit';

interface Booking {
    _id?: ObjectId;
    name: string;
    email: string;
    contactNumber: string;
    inquiryType: string;
    message?: string;
    // meetingDate/meetingTime/meetLink removed (no longer generated)
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    createdAt: Date;
    updatedAt: Date;
}

export async function POST(request: Request) {
    try {
        const rateLimited = rateLimitRequest(request, {
            namespace: 'booking',
            limit: 10,
            windowMs: 15 * 60 * 1000,
        });
        if (rateLimited) return rateLimited;

        const body = await request.json();

        const {
            name,
            email,
            contactNumber,
            inquiryType,
            message,
        } = body;

        // Validation
        if (!name || !email || !contactNumber || !inquiryType) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }
        if (name.length > 24 || email.length > 40 || (message && message.length > 300) || (contactNumber.length > 12 || contactNumber.length < 8) || (contactNumber && !/^\+?[0-9\- ]+$/.test(contactNumber))) {
            return NextResponse.json(
                { error: 'Input exceeds maximum allowed length' },
                { status: 400 }
            );
        }
        // Connect to database
        const { db } = await connectToDatabase();
        const bookingsCollection = db.collection<Booking>('bookings');

        // Create booking record (no calendar event)
        const newBooking: Omit<Booking, '_id'> = {
            name,
            email,
            contactNumber,
            inquiryType,
            message: message || '',
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await bookingsCollection.insertOne(newBooking as any);
        const bookingId = result.insertedId.toString();

        // Send a simple confirmation to the user that Mayank will contact them, and notify admin
        const userHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Consultation Request Received</title>

        <style>
            body {
                font-family: Arial, Helvetica, sans-serif;
                background-color: #f2f2f2;
                margin: 0;
                padding: 0;
            }

            .container {
                max-width: 600px;
                margin: 30px auto;
                background: #ffffff;
                border-radius: 6px;
                overflow: hidden;
                border: 1px solid #e5e5e5;
            }

            .header {
                background: #000000;
                color: #ffffff;
                padding: 20px;
                text-align: center;
            }

            .header h2 {
                margin: 0;
                font-size: 20px;
                font-weight: 600;
                letter-spacing: 0.3px;
            }

            .content {
                padding: 24px;
                color: #111111;
                line-height: 1.6;
                font-size: 14px;
            }

            .content p {
                margin: 0 0 14px;
            }

            .box {
                background: #f8f8f8;
                border-left: 4px solid #000000;
                padding: 14px;
                margin: 16px 0;
                border-radius: 4px;
            }

            .footer {
                background: #fafafa;
                padding: 18px;
                text-align: center;
                font-size: 12px;
                color: #333333;
                border-top: 1px solid #e5e5e5;
            }

            a {
                color: #000000;
                text-decoration: underline;
            }
        </style>
        </head>

        <body>
        <div class="container">

            <div class="header">
                <h2>Consultation Request Received</h2>
            </div>

            <div class="content">
                <p>Hi <strong>${name}</strong>,</p>

                <p>
                    Thank you for reaching out. I’ve received your consultation request and will
                    personally review it.
                </p>

                <div class="box">
                    <p><strong>Inquiry Type:</strong> ${inquiryType}</p>
                    <p>
                        <strong>Your Message:</strong><br />
                        ${message || 'No additional message provided.'}
                    </p>
                </div>

                <p>
                    I’ll contact you shortly via email or phone to discuss the next steps.
                </p>

                <p>
                    Best regards,<br />
                    <strong>Mayank Luthyagi</strong><br />
                    📞 9205460236<br />
                    📧 <a href="mailto:info@mayankluthyagi.com">info@mayankluthyagi.com</a><br />
                    🌐 <a href="https://mayankluthyagi.com" target="_blank">mayankluthyagi.com</a>
                </p>
            </div>

            <div class="footer">
                <p>
                    You received this email because you submitted a consultation request on
                    <a href="https://mayankluthyagi.com" target="_blank">mayankluthyagi.com</a>
                </p>
            </div>

        </div>
        </body>
        </html>
        `;

        const userText = `Consultation Request Received
        Hi ${name},

        Thank you for reaching out. I’ve received your consultation request and will personally review it.

        Inquiry Type: ${inquiryType}

        Your Message:
        ${message || 'No additional message provided.'}

        I’ll contact you shortly via email or phone to discuss the next steps.

        Best regards,
        Mayank Luthyagi
        📞 9205460236
        📧 info@mayankluthyagi.com
        🌐 mayankluthyagi.com
        `;

        await sendEmail({
            to: email,
            subject: "Thanks — I'll contact you soon",
            html: userHtml,
            text: userText,
            from: 'Mayank Luthyagi <contact@mayankluthyagi.com>',
            replyTo: 'info@mayankluthyagi.com'
        });

        const adminEmail = process.env.ADMIN_EMAIL || 'info@mayankluthyagi.com';
        const adminHtml = `
        <!DOCTYPE html>
        <html>
        <head>
        <meta charset="UTF-8" />
        <style>
            body {
            background: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            color: #000000;
            padding: 20px;
            }
            .card {
            max-width: 600px;
            margin: auto;
            border: 1px solid #000000;
            padding: 20px;
            }
            h3 {
            margin-top: 0;
            text-transform: uppercase;
            font-size: 16px;
            border-bottom: 1px solid #000000;
            padding-bottom: 10px;
            }
            ul {
            list-style: none;
            padding: 0;
            margin: 16px 0;
            }
            li {
            margin-bottom: 10px;
            }
            .booking-id {
            border-top: 1px solid #000000;
            padding-top: 12px;
            font-size: 13px;
            }
        </style>
        </head>
        <body>
        <div class="card">
            <h3>New Booking Request</h3>

            <ul>
            <li><strong>Name:</strong> ${name}</li>
            <li><strong>Email:</strong> ${email}</li>
            <li><strong>Contact:</strong> ${contactNumber}</li>
            <li><strong>Inquiry:</strong> ${inquiryType}</li>
            <li><strong>Message:</strong> ${message || 'No message provided'}</li>
            </ul>

            <div class="booking-id">
            <strong>Booking ID:</strong> ${bookingId}
            </div>
        </div>
        </body>
        </html>
        `;



        const adminText = `New Booking Request
Name: ${name}
Email: ${email}
Contact: ${contactNumber}
Inquiry: ${inquiryType}
Message: ${message || 'No message provided'}
Booking ID: ${bookingId}
`;

        await sendEmail({
            to: adminEmail,
            subject: `New Booking Request: ${name} - ${inquiryType}`,
            html: adminHtml,
            text: adminText,
            from: 'Booking System <contact@mayankluthyagi.com>'
        });

        console.log(`Booking request stored and emails sent to ${email} and ${adminEmail}`);

        return NextResponse.json({
            success: true,
            message: 'Booking request created successfully',
            booking: {
                id: bookingId,
                status: 'pending',
            },
        });

    } catch (error: any) {
        console.error('Booking error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to create booking' },
            { status: 500 }
        );
    }
}


// GET endpoint to fetch bookings (admin only - add authentication)
export async function GET(request: Request) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { searchParams } = new URL(request.url);
        const email = searchParams.get('email');
        const status = searchParams.get('status');

        const { db } = await connectToDatabase();
        const bookingsCollection = db.collection<Booking>('bookings');

        const query: any = {};
        if (email) query.email = email;
        if (status) query.status = status;

        const bookings = await bookingsCollection
            .find(query)
            .sort({ createdAt: -1 })
            .limit(50)
            .toArray();

        return NextResponse.json({
            success: true,
            bookings,
        });

    } catch (error: any) {
        console.error('Fetch bookings error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch bookings' },
            { status: 500 }
        );
    }
}

// DELETE endpoint to remove a booking by id (and cancel Google event if present)
export async function DELETE(request: Request) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Missing booking id' }, { status: 400 });
        }

        const { db } = await connectToDatabase();
        const bookingsCollection = db.collection<Booking>('bookings');

        const booking = await bookingsCollection.findOne({ _id: new ObjectId(id) });
        if (!booking) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
        }

        // Delete booking document
        await bookingsCollection.deleteOne({ _id: new ObjectId(id) });

        return NextResponse.json({ success: true, message: 'Booking deleted' });
    } catch (error: any) {
        console.error('Delete booking error:', error);
        return NextResponse.json({ error: error.message || 'Failed to delete booking' }, { status: 500 });
    }
}
