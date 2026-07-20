"use client";
import React from 'react';
import { Calendar } from 'lucide-react';

interface Booking {
    _id: string;
    name: string;
    email: string;
    contactNumber: string;
    inquiryType: string;
    date: string;
    time: string;
    status: string;
    message?: string;
    meetLink: string;
}

interface BookingsTabProps {
    bookings: Booking[];
    handleDeleteBooking: (bookingId: string) => void;
}

export default function BookingsTab({ bookings, handleDeleteBooking }: BookingsTabProps) {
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

    const statusColors: { [key: string]: string } = {
        'pending': 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400',
        'confirmed': 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400',
        'completed': 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400',
        'cancelled': 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400',
    };

    return (
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                My Booked Meetings
            </h2>
            {bookings.length === 0 ? (
                <div className="text-center py-12">
                    <Calendar className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-2">No bookings yet</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">Your consultation bookings will appear here</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div
                            key={booking._id}
                            className="border border-gray-200 dark:border-zinc-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                        >
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                            {inquiryTypeLabels[booking.inquiryType] || booking.inquiryType}
                                        </h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] || statusColors.pending}`}>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Name:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">{booking.name}</span>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Email:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">{booking.email}</span>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Phone:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">{booking.contactNumber}</span>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Booking ID:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400 font-mono text-xs">{booking._id}</span>
                                        </div>
                                    </div>

                                    {booking.message && (
                                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-zinc-700">
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Message:</span>
                                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{booking.message}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">

                                    <button
                                        onClick={() => handleDeleteBooking(booking._id)}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-center text-sm font-medium whitespace-nowrap"
                                        title="Delete booking"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
