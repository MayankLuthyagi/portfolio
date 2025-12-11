import { NextResponse } from 'next/server';
import { connectToDatabase } from '../../../lib/db';
import { sendEmail, getBookingConfirmationEmail } from '../../../lib/emailService';
import { createGoogleMeetEvent, createMeetingDateTime } from '../../../lib/googleCalendar';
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
    googleEventId?: string; // Store Google Calendar event ID
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    createdAt: Date;
    updatedAt: Date;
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

        // Check if slot is already booked
        const parsedDate = new Date(meetingDate);
        const existingBooking = await bookingsCollection.findOne({
            meetingDate: {
                $gte: new Date(parsedDate.setHours(0, 0, 0, 0)),
                $lt: new Date(parsedDate.setHours(23, 59, 59, 999))
            },
            meetingTime: meetingTime,
            status: { $ne: 'cancelled' }
        });

        if (existingBooking) {
            return NextResponse.json(
                { error: 'This time slot is already booked. Please select a different time.' },
                { status: 409 }
            );
        }

        // Create booking record
        const newBooking: Omit<Booking, '_id'> = {
            name,
            email,
            contactNumber,
            inquiryType,
            message: message || '',
            meetingDate: new Date(meetingDate),
            meetingTime,
            meetLink: '', // Will be updated after Google Calendar event creation
            googleEventId: '', // Will be updated after Google Calendar event creation
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await bookingsCollection.insertOne(newBooking as any);
        const bookingId = result.insertedId.toString();

        // Create Google Calendar event with Meet link
        let meetLink = '';
        let googleEventId = '';

        try {
            // Parse meeting date and time
            const { start: startDateTime, end: endDateTime } = createMeetingDateTime(
                meetingDate,
                meetingTime
            );

            // Map inquiry type to readable format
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

            const inquiryLabel = inquiryTypeLabels[inquiryType] || inquiryType;

            // Create Google Calendar event
            const calendarEvent = await createGoogleMeetEvent({
                summary: `Consultation: ${inquiryLabel} - ${name}`,
                description: `Consultation meeting with ${name}\n\nInquiry Type: ${inquiryLabel}\nEmail: ${email}\nPhone: ${contactNumber}\n\nMessage:\n${message || 'No additional message'}`,
                startDateTime,
                endDateTime,
                attendees: [email, 'contact@mayankluthyagi.com'],
                timezone: 'Asia/Kolkata',
            });

            meetLink = calendarEvent.hangoutLink;
            googleEventId = calendarEvent.id;

            console.log('Google Meet event created:', { eventId: googleEventId, meetLink });
        } catch (error: any) {
            console.error('Error creating Google Calendar event:', error);
            // Fallback to placeholder if Google Calendar fails
            const meetingCode = `${bookingId.substring(0, 8)}-${Date.now().toString(36)}`;
            meetLink = `https://meet.google.com/${meetingCode}`;
            console.warn('Using fallback meet link:', meetLink);
        }

        // Update booking with meet link and Google event ID
        await bookingsCollection.updateOne(
            { _id: result.insertedId },
            {
                $set: {
                    meetLink,
                    googleEventId,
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
            subject: 'Your Consultation is Confirmed - Mayank Luthyagi',
            html: userEmailHtml,
            from: 'Mayank Luthyagi <contact@mayankluthyagi.com>'
        });

        const adminEmail = 'contact@mayankluthyagi.com';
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
            subject: `New Booking: ${name} - ${inquiryType}`,
            html: adminEmailHtml,
            from: 'Booking System <contact@mayankluthyagi.com>'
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
