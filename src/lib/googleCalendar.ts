import { google } from 'googleapis';

/**
 * Google Calendar API Service
 * Handles Google Meet link generation using OAuth 2.0
 */

interface MeetingDetails {
    summary: string;
    description: string;
    startDateTime: Date;
    endDateTime: Date;
    attendees: string[];
    timezone?: string;
}

interface CalendarEvent {
    id: string;
    htmlLink: string;
    hangoutLink: string;
    summary: string;
    start: any;
    end: any;
}

/**
 * Get authenticated Google Calendar client using OAuth 2.0 Client
 * Uses Client ID, Client Secret, and Refresh Token
 */
async function getCalendarClient() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
        throw new Error('Google OAuth credentials not configured. Required: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN');
    }

    try {
        const oauth2Client = new google.auth.OAuth2(
            clientId,
            clientSecret,
            'http://localhost:3000/api/auth/callback/google'
        );

        // Set the refresh token
        oauth2Client.setCredentials({
            refresh_token: refreshToken,
        });

        // Test the credentials by getting a fresh access token
        try {
            await oauth2Client.getAccessToken();
        } catch (error: any) {
            console.error('Failed to get access token:', error);
            throw new Error('Refresh token is invalid or expired. Please generate a new one.');
        }

        return google.calendar({ version: 'v3', auth: oauth2Client });
    } catch (error: any) {
        console.error('Error setting up Google OAuth:', error);
        throw error;
    }
}

/**
 * Create a Google Calendar event with Meet link
 * @param details - Meeting details
 * @returns Calendar event with Google Meet link
 */
export async function createGoogleMeetEvent(details: MeetingDetails): Promise<CalendarEvent> {
    try {
        const calendar = await getCalendarClient();
        const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

        console.log('Creating Google Calendar event:', {
            summary: details.summary,
            startDateTime: details.startDateTime.toISOString(),
            endDateTime: details.endDateTime.toISOString(),
            calendarId
        });

        const event = {
            summary: details.summary,
            description: details.description,
            start: {
                dateTime: details.startDateTime.toISOString(),
                timeZone: details.timezone || 'Asia/Kolkata',
            },
            end: {
                dateTime: details.endDateTime.toISOString(),
                timeZone: details.timezone || 'Asia/Kolkata',
            },
            attendees: details.attendees.map(email => ({ email })),
            conferenceData: {
                createRequest: {
                    requestId: `meet-${Date.now()}`,
                    conferenceSolutionKey: {
                        type: 'hangoutsMeet',
                    },
                },
            },
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'email', minutes: 24 * 60 }, // 1 day before
                    { method: 'popup', minutes: 30 }, // 30 minutes before
                ],
            },
        };

        console.log('Inserting event to calendar...');
        const response = await calendar.events.insert({
            calendarId: calendarId,
            conferenceDataVersion: 1,
            requestBody: event,
            sendUpdates: 'all', // Send email invites to all attendees
        });

        const createdEvent = response.data;
        console.log('Calendar event created successfully:', {
            id: createdEvent.id,
            hangoutLink: createdEvent.hangoutLink,
            htmlLink: createdEvent.htmlLink
        });

        if (!createdEvent.hangoutLink) {
            throw new Error('Failed to create Google Meet link');
        }

        return {
            id: createdEvent.id || '',
            htmlLink: createdEvent.htmlLink || '',
            hangoutLink: createdEvent.hangoutLink,
            summary: createdEvent.summary || '',
            start: createdEvent.start,
            end: createdEvent.end,
        };
    } catch (error: any) {
        console.error('Error creating Google Meet event:', error);
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            errors: error.errors
        });
        throw new Error(`Failed to create Google Meet event: ${error.message}`);
    }
}

/**
 * Update a Google Calendar event
 * @param eventId - Event ID to update
 * @param details - Updated meeting details
 */
export async function updateGoogleMeetEvent(
    eventId: string,
    details: Partial<MeetingDetails>
): Promise<CalendarEvent> {
    try {
        const calendar = await getCalendarClient();
        const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

        const updateData: any = {};

        if (details.summary) updateData.summary = details.summary;
        if (details.description) updateData.description = details.description;
        if (details.startDateTime) {
            updateData.start = {
                dateTime: details.startDateTime.toISOString(),
                timeZone: details.timezone || 'Asia/Kolkata',
            };
        }
        if (details.endDateTime) {
            updateData.end = {
                dateTime: details.endDateTime.toISOString(),
                timeZone: details.timezone || 'Asia/Kolkata',
            };
        }
        if (details.attendees) {
            updateData.attendees = details.attendees.map(email => ({ email }));
        }

        const response = await calendar.events.patch({
            calendarId: calendarId,
            eventId: eventId,
            requestBody: updateData,
            sendUpdates: 'all',
        });

        const updatedEvent = response.data;

        return {
            id: updatedEvent.id || '',
            htmlLink: updatedEvent.htmlLink || '',
            hangoutLink: updatedEvent.hangoutLink || '',
            summary: updatedEvent.summary || '',
            start: updatedEvent.start,
            end: updatedEvent.end,
        };
    } catch (error: any) {
        console.error('Error updating Google Meet event:', error);
        throw new Error(`Failed to update Google Meet event: ${error.message}`);
    }
}

/**
 * Cancel/Delete a Google Calendar event
 * @param eventId - Event ID to cancel
 */
export async function cancelGoogleMeetEvent(eventId: string): Promise<void> {
    try {
        const calendar = await getCalendarClient();
        const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

        await calendar.events.delete({
            calendarId: calendarId,
            eventId: eventId,
            sendUpdates: 'all', // Notify all attendees
        });
    } catch (error: any) {
        console.error('Error canceling Google Meet event:', error);
        throw new Error(`Failed to cancel Google Meet event: ${error.message}`);
    }
}

/**
 * Helper function to parse meeting time and create Date objects
 */
export function createMeetingDateTime(dateStr: string, timeStr: string): { start: Date; end: Date } {
    // Parse time (e.g., "07:00 PM")
    const [time, period] = timeStr.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    let hour24 = hours;
    if (period === 'PM' && hours !== 12) hour24 += 12;
    if (period === 'AM' && hours === 12) hour24 = 0;

    // Create start date in IST
    const startDate = new Date(dateStr);
    startDate.setHours(hour24, minutes, 0, 0);

    // Meeting duration: 30 minutes
    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + 30);

    return { start: startDate, end: endDate };
}
