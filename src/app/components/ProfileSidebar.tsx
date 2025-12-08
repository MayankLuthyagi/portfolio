"use client";
import Image from "next/image";
import React from "react";

type Props = {
    profileData: any;
    onBook: () => void;
};

export default function ProfileSidebar({ profileData, onBook }: Props) {
    return (
        <div className="w-full md:w-1/2 bg-[#0f0f10] text-white px-6 py-10 md:p-16 flex flex-col justify-center md:sticky md:top-16 md:h-[calc(100vh-4rem)] z-10">
            <div className="max-w-md mx-auto md:mx-0 text-center md:text-left">
                <div className="w-20 h-20 md:w-20 md:h-20 mx-auto md:mx-0 rounded-full overflow-hidden mb-4 md:mb-2 relative">
                    <Image
                        src="/mayank.png"
                        alt={profileData.name}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3">
                    {profileData.name}
                </h1>

                <h2 className="text-lg sm:text-xl text-zinc-400 font-medium mb-5">
                    {profileData.role}
                </h2>

                <div className="relative pl-4 border-l-2 border-zinc-700 mb-6">
                    <p className="text-zinc-300 text-base sm:text-lg leading-relaxed">
                        {profileData.oneLiner}
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700 text-sm text-zinc-300 mb-6">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    {profileData.status}
                </div>

                <div className="flex flex-col gap-3 text-zinc-400 items-center md:items-start">
                    <div className="flex items-center gap-2">{profileData.location}</div>
                    <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                        {profileData.email}
                    </div>
                </div>

                <button
                    onClick={onBook}
                    className="mt-8 px-8 py-3 bg-white text-black font-semibold rounded-lg hover:bg-zinc-200 transition-all w-full sm:w-auto"
                >
                    Book a Call
                </button>
            </div>
        </div>
    );
}
