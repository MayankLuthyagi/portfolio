import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

// GET /api/bookings/available-slots?date=2025-12-15&timezone=America/New_York
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const dateParam = searchParams.get('date');
        const userTimezone = searchParams.get('timezone') || 'Asia/Kolkata';

        if (!dateParam) {
            return NextResponse.json(
                { success: false, error: 'Date parameter is required' },
                { status: 400 }
            );
        }

        const { db } = await connectToDatabase();
        const bookingsCollection = db.collection('bookings');

        // Get all bookings for analysis (not cancelled)
        const allBookings = await bookingsCollection
            .find({
                status: { $ne: 'cancelled' }
            })
            .toArray();

        // Only consider bookings that actually have meetingDate and meetingTime
        const bookingsWithMeetings = allBookings.filter(b => b.meetingDate && b.meetingTime);

        // Define IST time slots based on day of week
        const selectedDate = new Date(dateParam + 'T00:00:00');
        const dayOfWeek = selectedDate.getDay();

        let istTimeSlots: string[] = [];

        // Saturday (6): 9 AM to 10 PM IST
        if (dayOfWeek === 6) {
            istTimeSlots = [
                '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
                '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
                '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
                '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM',
                '09:00 PM', '09:30 PM', '10:00 PM'
            ];
        } else {
            // Monday to Sunday (not Saturday): 7 PM to 10 PM IST
            istTimeSlots = [
                '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM',
                '09:00 PM', '09:30 PM', '10:00 PM'
            ];
        }

        // Convert each IST slot to UTC timestamp and check if booked
        const availableSlots: Array<{
            istTime: string;
            userTime: string;
            userDate: string;
            dayLabel: string;
            available: boolean;
        }> = [];

        for (const istTime of istTimeSlots) {
            // Parse IST time
            const [time, period] = istTime.split(' ');
            const [hours, minutes] = time.split(':').map(Number);
            let hour24 = hours;
            if (period === 'PM' && hours !== 12) hour24 += 12;
            if (period === 'AM' && hours === 12) hour24 = 0;

            // Build an ISO string representing the IST time (UTC+05:30) so it's parsed reliably
            const pad = (n: number) => n.toString().padStart(2, '0');
            const istIso = `${dateParam}T${pad(hour24)}:${pad(minutes)}:00+05:30`;
            const istDate = new Date(istIso);

            // Check if this slot is already booked
            const isBooked = bookingsWithMeetings.some(booking => {
                const bookingDate = new Date(booking.meetingDate);
                const bookingTime = booking.meetingTime;

                // Parse booking time
                const [bTime, bPeriod] = bookingTime.split(' ');
                const [bHours, bMinutes] = bTime.split(':').map(Number);
                let bHour24 = bHours;
                if (bPeriod === 'PM' && bHours !== 12) bHour24 += 12;
                if (bPeriod === 'AM' && bHours === 12) bHour24 = 0;

                // Compare date and time
                return (
                    bookingDate.toDateString() === istDate.toDateString() &&
                    bHour24 === hour24 &&
                    bMinutes === minutes
                );
            });

            // Convert to user's timezone
            const userLocalDate = new Date(istDate.toLocaleString('en-US', { timeZone: userTimezone }));

            const timeOptions: Intl.DateTimeFormatOptions = {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
                timeZone: userTimezone
            };

            const formattedTime = istDate.toLocaleString('en-US', timeOptions);
            const formattedDate = userLocalDate.toISOString().split('T')[0];

            // Check if day changed
            const istDay = new Date(dateParam).getDay();
            const userDay = userLocalDate.getDay();
            let dayLabel = '';

            if (userDay !== istDay) {
                if (userDay > istDay || (istDay === 6 && userDay === 0)) {
                    dayLabel = ' (Next Day)';
                } else {
                    dayLabel = ' (Prev Day)';
                }
            }

            availableSlots.push({
                istTime,
                userTime: formattedTime,
                userDate: formattedDate,
                dayLabel,
                available: !isBooked
            });
        }

        return NextResponse.json({
            success: true,
            slots: availableSlots
        });

    } catch (error: any) {
        console.error('Error fetching available slots:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Failed to fetch available slots' },
            { status: 500 }
        );
    }
}
