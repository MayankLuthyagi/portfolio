"use client";

import { useState, useEffect } from "react";

interface ProfileBoxProps {
    services: string[];
}

export default function ProfileBox({ services }: ProfileBoxProps) {
    const [serviceIndex, setServiceIndex] = useState(0);
    const [isFading, setIsFading] = useState(false);
    const [textPosition, setTextPosition] = useState({ top: '20%', left: '10%' });

    const getRandomPos = () => ({
        top: `${Math.floor(Math.random() * 65) + 10}%`,
        left: `${Math.floor(Math.random() * 65) + 10}%`
    });

    useEffect(() => {
        const interval = setInterval(() => {
            setIsFading(true);
            setTimeout(() => {
                setServiceIndex((prev) => (prev + 1) % services.length);
                setTextPosition(getRandomPos());
                setIsFading(false);
            }, 500);
        }, 3000);
        return () => clearInterval(interval);
    }, [services.length]);

    const currentService = services[serviceIndex];

    return (
        <section className="bg-[#161617] border border-white/10 rounded-xl flex flex-col md:col-span-1 h-[400px] md:h-full relative overflow-hidden z-0">
            <div className="p-3 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#161617] z-10">
                <div className="flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white/80">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-[10px] font-semibold tracking-widest text-white/60 uppercase">Profile</span>
                </div>
            </div>

            <div className="flex-grow relative flex justify-center items-center w-full overflow-hidden">
                <div
                    className={`absolute z-30 transition-all duration-500 ease-in-out ${isFading ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
                    style={{ top: textPosition.top, left: textPosition.left }}
                >
                    <div className="text-[10px] md:text-xs font-mono font-medium text-white/80 leading-tight bg-black/40 backdrop-blur-sm px-2 py-1 rounded border border-white/5 shadow-xl whitespace-nowrap">
                        {currentService}
                    </div>
                </div>

                <div className="w-full h-full flex flex-col justify-center items-center p-4">
                    <img
                        src="/logo/hello2.gif"
                        alt=""
                        className="max-w-[200px] md:max-w-[300px] object-contain opacity-90"
                        onError={(e) => e.currentTarget.style.display = 'none'}
                    />
                    <div className="mt-4 text-center relative z-20">
                        <h2 className="text-2xl md:text-3xl font-light text-white/90 italic mb-1">Hola Amigo</h2>
                    </div>
                </div>
            </div>
        </section>
    );
}
