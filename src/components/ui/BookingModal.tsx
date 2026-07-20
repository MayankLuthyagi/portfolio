"use client";
import { useState, useEffect } from "react";

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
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
            'Asia/Calcutta': 'IST',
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


    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setBookingError('');

        try {
            const payload = {
                name: bookingForm.name,
                email: bookingForm.email,
                contactNumber: bookingForm.contactNumber,
                inquiryType: bookingForm.inquiryType,
                message: bookingForm.message,
            };

            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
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
        <div className="fixed inset-0 z-[9999] flex items-center justify-center
        bg-black/80 backdrop-blur-sm p-2 sm:p-4 animate-in fade-in duration-200">

            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto
            bg-[#161617] rounded-lg shadow-2xl border border-white/10">

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-3 right-3 z-50 p-2 bg-white/10
                hover:bg-white/20 rounded-full text-white transition cursor-pointer"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>

                {/* Success Screen */}
                {bookingSuccess ? (
                <div className="p-6 sm:p-8 text-center">
                    {/* Check Icon */}
                    <div className="w-14 h-14 sm:w-16 sm:h-16 border border-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">
                    Booking Confirmed
                    </h3>

                    <p className="text-white/60 mb-6">
                    Thank you. I’ll contact you shortly via email or phone.
                    </p>
                </div>
                ) : (
                    <div className="p-5 sm:p-8">

                        {/* Header */}
                        <div className="mb-5 text-center">
                            <h2 className="text-xl sm:text-2xl font-semibold text-white">Book a Consultation</h2>
                        </div>

                        {/* Simplified booking form (no date/time selection) */}
                        <div>
                            {/* ERROR */}
                            {bookingError && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded">
                                    {bookingError}
                                </div>
                            )}

                            <form onSubmit={handleBooking} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-white/60 mb-1 block">Name *</label>
                                    <input
                                        required
                                        maxLength={24}
                                        value={bookingForm.name}
                                        onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                                        className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded text-white"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-white/60 mb-1 block">Email *</label>
                                    <input
                                        type="email"
                                        maxLength={40}
                                        required
                                        value={bookingForm.email}
                                        onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                                        className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded text-white"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-white/60 mb-1 block">Contact Number *</label>
                                    <input
                                        type="tel"
                                        inputMode="numeric"
                                        required
                                        maxLength={12}
                                        value={bookingForm.contactNumber}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, ""); // remove non-numbers
                                            if (value.length <= 12) {
                                                setBookingForm({ ...bookingForm, contactNumber: value });
                                            }
                                        }}
                                        className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded text-white"
                                        placeholder="Enter contact number"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-white/60 mb-1 block">Inquiry For *</label>
                                    <select
                                        required
                                        value={bookingForm.inquiryType}
                                        onChange={(e) => setBookingForm({ ...bookingForm, inquiryType: e.target.value })}
                                        className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded text-white"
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

                                <div className="sm:col-span-2">
                                    <label className="text-sm text-white/60 mb-1 block">Message</label>
                                    <textarea
                                        maxLength={300}
                                        value={bookingForm.message}
                                        onChange={(e) => setBookingForm({ ...bookingForm, message: e.target.value })}
                                        className="w-full px-3 py-2 bg-black/60 border border-white/10 rounded text-white h-24"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full py-3 bg-white text-black font-semibold rounded hover:bg-gray-200
                                    disabled:opacity-50"
                                    >
                                        {isSubmitting ? "Booking..." : "Book a Call"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

}
