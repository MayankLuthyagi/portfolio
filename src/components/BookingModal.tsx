"use client";
import { useState, useEffect } from "react";

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
    const [userTimezone, setUserTimezone] = useState<string>('');
    const [bookingForm, setBookingForm] = useState({
        name: '',
        email: '',
        contactNumber: '',
        inquiryType: '',
        message: '',
        meetingDate: '',
        meetingTime: ''
    });
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [bookingError, setBookingError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableSlots, setAvailableSlots] = useState<any[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    // Detect user's timezone on mount
    useEffect(() => {
        const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setUserTimezone(detected);
    }, []);

    // Timezone conversion helpers
    const getTimezoneAbbreviation = (tz: string): string => {
        const abbreviations: Record<string, string> = {
            'America/New_York': 'ET',
            'America/Chicago': 'CT',
            'America/Los_Angeles': 'PT',
            'America/Denver': 'MT',
            'Europe/London': 'GMT',
            'Europe/Paris': 'CET',
            'Europe/Berlin': 'CET',
            'Asia/Kolkata': 'IST',
            'Asia/Dubai': 'GST',
            'Asia/Singapore': 'SGT',
            'Asia/Shanghai': 'CST',
            'Asia/Tokyo': 'JST',
            'Australia/Sydney': 'AEST',
            'Asia/Kathmandu': 'NPT',
            'Asia/Dhaka': 'BST',
        };
        return abbreviations[tz] || tz.split('/').pop() || tz;
    };

    // Fetch available slots when date changes
    useEffect(() => {
        if (!bookingForm.meetingDate || !userTimezone) {
            setAvailableSlots([]);
            return;
        }

        const fetchAvailableSlots = async () => {
            setLoadingSlots(true);
            try {
                const response = await fetch(
                    `/api/bookings/available-slots?date=${bookingForm.meetingDate}&timezone=${userTimezone}`
                );
                const data = await response.json();

                if (data.success) {
                    // Filter to only show available slots
                    const available = data.slots.filter((slot: any) => slot.available);
                    setAvailableSlots(available);
                } else {
                    setAvailableSlots([]);
                }
            } catch (error) {
                console.error('Error fetching slots:', error);
                setAvailableSlots([]);
            } finally {
                setLoadingSlots(false);
            }
        };

        fetchAvailableSlots();
    }, [bookingForm.meetingDate, userTimezone]);

    const convertISTToUserTimezone = (istTime: string, selectedDate: string): { time: string; date: string; dayLabel: string } => {
        if (!userTimezone) return { time: istTime, date: selectedDate, dayLabel: '' };

        // Parse IST time
        const [time, period] = istTime.split(' ');
        const [hours, minutes] = time.split(':').map(Number);
        let hour24 = hours;
        if (period === 'PM' && hours !== 12) hour24 += 12;
        if (period === 'AM' && hours === 12) hour24 = 0;

        // Create date object in IST
        const istDate = new Date(selectedDate);
        istDate.setHours(hour24, minutes, 0, 0);

        // Convert to user's timezone
        const userDate = new Date(istDate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
        const userLocalDate = new Date(istDate.toLocaleString('en-US', { timeZone: userTimezone }));

        // Format time in user's timezone
        const timeOptions: Intl.DateTimeFormatOptions = {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
            timeZone: userTimezone
        };

        const formattedTime = istDate.toLocaleString('en-US', timeOptions);
        const formattedDate = userLocalDate.toISOString().split('T')[0];

        // Check if day changed
        const istDay = new Date(selectedDate).getDay();
        const userDay = userLocalDate.getDay();
        let dayLabel = '';

        if (userDay !== istDay) {
            if (userDay > istDay || (istDay === 6 && userDay === 0)) {
                dayLabel = ' (Next Day)';
            } else {
                dayLabel = ' (Prev Day)';
            }
        }

        return { time: formattedTime, date: formattedDate, dayLabel };
    };

    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setBookingError('');

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingForm)
            });

            const data = await response.json();

            if (response.ok) {
                setBookingSuccess(true);
                setBookingForm({
                    name: '',
                    email: '',
                    contactNumber: '',
                    inquiryType: '',
                    message: '',
                    meetingDate: '',
                    meetingTime: ''
                });
            } else {
                setBookingError(data.error || 'Failed to book appointment');
            }
        } catch (error) {
            setBookingError('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        onClose();
        setBookingSuccess(false);
        setBookingError('');
        setBookingForm({
            name: '',
            email: '',
            contactNumber: '',
            inquiryType: '',
            message: '',
            meetingDate: '',
            meetingTime: ''
        });
    };

    const SimpleDatePicker = ({ value, onChange }: { value: string; onChange: (date: string) => void }) => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const isPastDate = (date: Date) => {
            const compareDate = new Date(date);
            compareDate.setHours(0, 0, 0, 0);
            const compareToday = new Date(today);
            compareToday.setHours(0, 0, 0, 0);
            // Must be at least 24 hours in advance
            const tomorrow = new Date(compareToday);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return compareDate < tomorrow;
        };

        const formatDate = (date: Date) => {
            return date.toISOString().split('T')[0];
        };

        const days = [];

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < (firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1); i++) {
            days.push(<div key={`empty-${i}`} className="p-2"></div>);
        }

        // Add actual days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentYear, currentMonth, day);
            const dateStr = formatDate(date);
            const isSelected = value === dateStr;
            const isDisabled = isPastDate(date);

            days.push(
                <button
                    key={day}
                    onClick={() => !isDisabled && onChange(dateStr)}
                    disabled={isDisabled}
                    type="button"
                    className={`p-2 md:p-3 text-center rounded text-sm transition-all ${isSelected
                        ? 'bg-white text-black font-bold shadow-lg'
                        : isDisabled
                            ? 'text-white/20 cursor-not-allowed'
                            : 'text-white/70 hover:bg-white/10 border border-white/10'
                        }`}
                >
                    {day}
                </button>
            );
        }

        return (
            <div>
                <div className="text-center font-bold text-white mb-4">
                    {monthNames[currentMonth]} {currentYear}
                </div>
                <div className="grid grid-cols-7 gap-1 mb-2 text-xs font-bold text-white/40 text-center">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                        <div key={day}>{day}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {days}
                </div>
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#161617] rounded-lg shadow-2xl border border-white/10">
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                </button>

                {bookingSuccess ? (
                    <div className="p-8 text-center">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                        </div>
                        <h3 className="text-2xl font-semibold text-white mb-2">Booking Confirmed!</h3>
                        <p className="text-white/60 mb-6">Check your email for the meeting link and details.</p>
                        <button
                            onClick={handleClose}
                            className="px-6 py-2 bg-white text-black font-medium rounded hover:bg-gray-200 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <div className="p-8">
                        <div className="mb-6">
                            <h2 className="text-2xl font-semibold text-white">Book a Consultation</h2>
                            {userTimezone && (
                                <p className="text-sm text-white/60 mt-1">
                                    Times shown in {getTimezoneAbbreviation(userTimezone)}
                                </p>
                            )}
                        </div>

                        {/* Show Calendar & Time Selection OR Form */}
                        {!bookingForm.meetingTime ? (
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                {/* Calendar Section */}
                                <div className="md:col-span-3">
                                    <h3 className="text-xl font-semibold mb-4 text-white">Select a Date</h3>
                                    <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                        <SimpleDatePicker
                                            value={bookingForm.meetingDate}
                                            onChange={(date) => setBookingForm({ ...bookingForm, meetingDate: date, meetingTime: '' })}
                                        />
                                    </div>
                                    <p className="text-xs text-white/40 mt-2">* Bookings must be made at least 24 hours in advance</p>
                                </div>

                                {/* Time Selection */}
                                <div className="md:col-span-1">
                                    <h3 className="text-xl font-semibold mb-4 text-white">Select Time</h3>
                                    <div className="h-96 overflow-y-auto pr-2 flex flex-col gap-2">
                                        {loadingSlots ? (
                                            <div className="flex flex-col items-center justify-center py-10">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white/60"></div>
                                                <p className="text-white/40 text-sm mt-3">Loading available slots...</p>
                                            </div>
                                        ) : bookingForm.meetingDate ? (
                                            availableSlots.length > 0 ? (
                                                availableSlots.map((slot) => (
                                                    <button
                                                        key={slot.istTime}
                                                        onClick={() => setBookingForm({ ...bookingForm, meetingTime: slot.istTime })}
                                                        className="px-4 py-3 rounded-lg text-sm font-medium transition-all bg-white/5 text-white/80 hover:bg-white/10 border border-white/10 text-left"
                                                    >
                                                        <div className="font-semibold">
                                                            {slot.userTime}{slot.dayLabel}
                                                        </div>
                                                        <div className="text-xs text-white/40 mt-1">
                                                            IST: {slot.istTime}
                                                        </div>
                                                    </button>
                                                ))
                                            ) : (
                                                <p className="text-center text-white/40 mt-10 text-sm">
                                                    No slots available for this date.<br />All times are booked or date is too soon.
                                                </p>
                                            )
                                        ) : (
                                            <p className="text-center text-white/40 mt-10 text-sm">
                                                Please select a date first
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-xs text-white/30 mt-3">
                                        Times in {getTimezoneAbbreviation(userTimezone)}<br />
                                        <span className="text-white/20">30-minute slots • Available times only</span>
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div>
                                {/* Back Button & Selected Date/Time Display */}
                                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                                    <button
                                        onClick={() => setBookingForm({ ...bookingForm, meetingTime: '' })}
                                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M19 12H5M12 19l-7-7 7-7" />
                                        </svg>
                                        Change Date & Time
                                    </button>
                                    <div className="text-sm text-white/80">
                                        <span className="font-semibold">{new Date(bookingForm.meetingDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                        <span className="mx-2">•</span>
                                        <span className="font-semibold">
                                            {convertISTToUserTimezone(bookingForm.meetingTime, bookingForm.meetingDate).time} {getTimezoneAbbreviation(userTimezone)}{convertISTToUserTimezone(bookingForm.meetingTime, bookingForm.meetingDate).dayLabel}
                                        </span>
                                        {userTimezone !== 'Asia/Kolkata' && (
                                            <div className="text-xs text-white/50 mt-1">
                                                IST: {bookingForm.meetingTime}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {bookingError && (
                                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
                                        {bookingError}
                                    </div>
                                )}

                                <h3 className="text-xl font-semibold mb-6 text-white">Enter Your Details</h3>

                                <form onSubmit={handleBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-white/60 mb-2 font-medium">Name *</label>
                                        <input
                                            type="text"
                                            value={bookingForm.name}
                                            onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded text-white focus:outline-none focus:border-white/30"
                                            placeholder="Your full name"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm text-white/60 mb-2 font-medium">Email *</label>
                                        <input
                                            type="email"
                                            value={bookingForm.email}
                                            onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded text-white focus:outline-none focus:border-white/30"
                                            placeholder="you@example.com"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm text-white/60 mb-2 font-medium">Contact Number *</label>
                                        <input
                                            type="tel"
                                            value={bookingForm.contactNumber}
                                            onChange={(e) => setBookingForm({ ...bookingForm, contactNumber: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded text-white focus:outline-none focus:border-white/30"
                                            placeholder="+1 234 567 8900"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm text-white/60 mb-2 font-medium">Inquiry For *</label>
                                        <select
                                            value={bookingForm.inquiryType}
                                            onChange={(e) => setBookingForm({ ...bookingForm, inquiryType: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded text-white focus:outline-none focus:border-white/30"
                                            required
                                        >
                                            <option value="">Select a service</option>
                                            <option value="personal-portfolio">Personal Portfolio</option>
                                            <option value="business-portfolio">Business Portfolio</option>
                                            <option value="saas-product">SaaS Product</option>
                                            <option value="e-commerce">E-Commerce</option>
                                            <option value="landing-page">Landing Page</option>
                                            <option value="cloud-management">Cloud Management</option>
                                            <option value="digital-marketing">Digital Marketing</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm text-white/60 mb-2 font-medium">Message</label>
                                        <textarea
                                            value={bookingForm.message}
                                            onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-black/20 border border-white/10 rounded text-white focus:outline-none focus:border-white/30 h-24 resize-none"
                                            placeholder="Tell us about your project..."
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full py-3 bg-white text-black font-semibold rounded hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
