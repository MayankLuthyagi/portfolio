import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../lib/db';
import { sendEmail, getBookingConfirmationEmail } from '../../../lib/emailService';
import { ObjectId } from 'mongodb';

interface Booking {
    _id?: ObjectId;
    name: string;
    email: string;
    contactNumber: string;
    inquiryType: string;
    message?: string;
    meetingDate: Date;
    meetingTime: string;
    meetLink: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    createdAt: Date;
    updatedAt: Date;
}

// Generate Google Meet link (you can also use Zoom API or other services)
function generateMeetLink(bookingId: string): string {
    // For Google Meet, you would typically use Google Calendar API
    // For now, returning a placeholder. You can integrate with:
    // 1. Google Calendar API to create events with Meet links
    // 2. Zoom API to create meetings
    // 3. Microsoft Teams API

    // Temporary solution - in production, use actual API
    const meetingCode = `${bookingId.substring(0, 8)}-${Date.now().toString(36)}`;
    return `https://meet.google.com/${meetingCode}`;
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const {
            name,
            email,
            contactNumber,
            inquiryType,
            message,
            meetingDate,
            meetingTime,
        } = body;

        // Validation
        if (!name || !email || !contactNumber || !inquiryType || !meetingDate || !meetingTime) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Connect to database
        const { db } = await connectToDatabase();
        const bookingsCollection = db.collection<Booking>('bookings');

        // Create booking record
        const newBooking: Omit<Booking, '_id'> = {
            name,
            email,
            contactNumber,
            inquiryType,
            message: message || '',
            meetingDate: new Date(meetingDate),
            meetingTime,
            meetLink: '', // Will be updated after creation
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await bookingsCollection.insertOne(newBooking as any);
        const bookingId = result.insertedId.toString();

        // Generate meet link using the booking ID
        const meetLink = generateMeetLink(bookingId);

        // Update booking with meet link
        await bookingsCollection.updateOne(
            { _id: result.insertedId },
            {
                $set: {
                    meetLink,
                    status: 'confirmed',
                    updatedAt: new Date()
                }
            }
        );

        // Format date for email
        const formattedDate = new Date(meetingDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });

        // Send confirmation email to user from contact@mayankluthyagi.com
        const userEmailHtml = getBookingConfirmationEmail(
            name,
            formattedDate,
            meetingTime,
            meetLink,
            inquiryType,
            false
        );

        await sendEmail({
            to: email,
            subject: '✅ Your Consultation is Confirmed - Mayank Luthyagi',
            html: userEmailHtml,
            from: {
                email: 'contact@mayankluthyagi.com',
                name: 'Mayank Luthyagi'
            }
        });

        // Send notification email to admin (info@mayankluthyagi.com) from contact@mayankluthyagi.com
        const adminEmail = 'info@mayankluthyagi.com';
        const adminEmailHtml = getBookingConfirmationEmail(
            name,
            formattedDate,
            meetingTime,
            meetLink,
            inquiryType,
            true,
            email,
            contactNumber
        );

        await sendEmail({
            to: adminEmail,
            subject: `🔔 New Booking: ${name} - ${inquiryType}`,
            html: adminEmailHtml,
            from: {
                email: 'contact@mayankluthyagi.com',
                name: 'Booking System'
            }
        });

        console.log(`Booking confirmation emails sent to ${email} and ${adminEmail}`);

        return NextResponse.json({
            success: true,
            message: 'Booking created successfully',
            booking: {
                id: bookingId,
                meetLink: meetLink,
                status: 'confirmed',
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
