"use client";

import { useState, useEffect } from "react";
import dynamic from 'next/dynamic';
import DropBar from "../app/components/DropBar";

export default function Home() {
    // Hover state for Map
    const [isMapHovered, setIsMapHovered] = useState(false);

    // Hover state for Timeline
    const [activeTimelineMarker, setActiveTimelineMarker] = useState<number | null>(null);

    // Data for Timeline Markers (includes coordinates for map centering)
    const timelineData: Record<number, { title: string; org: string; logo: string; coords?: { lat: number; lng: number; zoom?: number } }> = {
        1: {
            title: "Bachelor of Computer Application",
            org: "MDU",
            logo: "/logo/mdu_logo.png",
            coords: { lat: 28.8770, lng: 76.6211, zoom: 13 } // MDU (approx)
        },
        2: {
            title: "Master of Computer Application",
            org: "JC Bose University",
            logo: "/logo/jcbose_logo.png",
            coords: { lat: 28.364546, lng: 77.317513, zoom: 13 } // JC Bose Univ (approx)
        },
        3: {
            title: "Full Stack Developer",
            org: "Luneblaze",
            logo: "/logo/luneblaze_logo.png",
            coords: { lat: 28.3755221, lng: 77.326174, zoom: 13 } // Luneblaze (approx)
        }
    };

    // Project Data
    const projects = [
        { id: 1, img: "/projects/p1.gif", title: "E-Commerce Dashboard" },
        { id: 2, img: "/projects/p2.gif", title: "SaaS Landing Page" },
        { id: 3, img: "/projects/p3.gif", title: "AI Chat Interface" },
        { id: 4, img: "/projects/p4.gif", title: "Crypto Wallet App" },
        { id: 5, img: "/projects/p5.gif", title: "Portfolio 3D Map" },
    ];

    // Time breakdown state
    const [timeData, setTimeData] = useState({
        years: 0, months: 0, days: 0, hours: 0, minutes: 0
    });

    // Time Calculation Logic
    useEffect(() => {
        const calculateTime = () => {
            const start = new Date("2025-01-01T00:00:00");
            const now = new Date();
            let diff = now.getTime() - start.getTime();

            return {
                years: Math.floor(diff / (1000 * 60 * 60 * 24 * 365)),
                months: Math.floor(diff / (1000 * 60 * 60 * 24 * 30)) % 12,
                days: Math.floor(diff / (1000 * 60 * 60 * 24)) % 30,
                hours: Math.floor(diff / (1000 * 60 * 60)) % 24,
                minutes: Math.floor(diff / (1000 * 60)) % 60,
            };
        };

        const target = calculateTime();
        const duration = 2000;
        let startTime: number | null = null;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = progress * (2 - progress);

            setTimeData({
                years: Math.floor(eased * target.years),
                months: Math.floor(eased * target.months),
                days: Math.floor(eased * target.days),
                hours: Math.floor(eased * target.hours),
                minutes: Math.floor(eased * target.minutes),
            });

            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);

        const interval = setInterval(() => setTimeData(calculateTime()), 60000);
        return () => clearInterval(interval);
    }, []);

    // Map center state (used to control embedded map)
    const [mapCenter, setMapCenter] = useState({ lat: 22.9734, lng: 78.6569, zoom: 5 }); // India center default

    // Dynamically load MapClient (client-only Leaflet map)
    const MapClient = dynamic(() => import('./components/MapClient'), { ssr: false });

    const inlineTime = `${timeData.years}Y ${timeData.months}M ${timeData.days}D ${timeData.hours}H ${timeData.minutes}M`;

    return (
        // Mobile: Auto height (scrollable). Desktop: Fixed viewport height (dashboard style).
        <div className="min-h-screen md:h-[calc(100vh-48px)] bg-[#131111] font-sans text-white flex flex-col">
            <DropBar />

            {/* Main Content Area */}
            <main className="flex-grow p-4 overflow-y-auto md:overflow-hidden">

                {/* Grid System */}
                <div className="flex flex-col gap-4 md:grid md:grid-cols-3 md:grid-rows-[55%_auto] md:h-full">

                    {/* --- Box 1: Hero (Top Left) --- */}
                    <section className="bg-[#161617] border border-white/10 rounded-xl p-1 shadow-md flex flex-col md:col-span-1 h-80 md:h-full">
                        <div className="px-2 pt-2 shrink-0">
                            <h2 className="text-4xl pb-2 border-b border-white/10 text-white/70">
                                <i>Hola Amigo</i>
                            </h2>
                        </div>
                        <div className="flex-grow flex flex-col justify-center items-center overflow-hidden">
                            <img src="/logo/hello2.gif" alt="" className="w-full max-h-[80%] object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
                            <div className="hidden first:block text-center py-10 text-white/20 text-sm">
                                [Animated Hello GIF]
                            </div>
                        </div>
                        <div className="px-4 pb-4 text-center shrink-0">
                            <p className="text-xs text-white/60">Currently building digital products and growth tools.</p>
                        </div>
                    </section>

                    {/* --- Box 2: Map & Timeline (Top Right - Spans 2 cols) --- */}
                    <section className="relative border border-white/10 rounded-xl shadow-md overflow-hidden flex flex-col md:col-span-2 h-[450px] md:h-full">

                        {/* PART 1: MAP (Top 75%) */}
                        <div className="h-[75%] w-full relative">
                            <div className="absolute inset-0 w-full h-full">
                                <MapClient
                                    center={mapCenter}
                                    timelineData={timelineData}
                                    activeMarkerId={activeTimelineMarker}
                                    onMarkerClick={(id: number) => {
                                        const coords = timelineData[id]?.coords;
                                        if (coords) setMapCenter({ lat: coords.lat, lng: coords.lng, zoom: coords.zoom || 12 });
                                        setActiveTimelineMarker(id);
                                    }}
                                    onMarkerHover={(id: number | null) => setActiveTimelineMarker(id)}
                                />
                            </div>

                            <div className="absolute inset-0 bg-black/10 transition-colors duration-500 hover:bg-black/0 pointer-events-none" />

                            <div className="relative z-20 w-full h-full pointer-events-none">
                                {isMapHovered && (
                                    <div className="absolute left-1/2 top-[5%] -translate-x-1/2 w-[90%] md:w-[60%] max-w-[280px] z-30 pointer-events-auto">
                                        <div className="bg-black/60 backdrop-blur-md border border-white/20 p-2 rounded-xl shadow-2xl text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                                            <div className="flex justify-center gap-2 mb-2">
                                                <img src="/logo/luneblaze.png" alt="company" className="h-8 rounded-sm object-cover" />
                                            </div>
                                            <p className="text-xs text-white/80 mb-3">AI-powered accreditation SaaS.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* PART 2: TIMELINE (Bottom 25%) */}
                        <div className="h-[25%] w-full relative bg-[#161617] border-t border-white/10">

                            {/* Floating Card for Timeline Markers */}
                            <div className={`absolute -top-24 md:-top-16 left-1/2 -translate-x-1/2 z-30 transition-all duration-300 ease-in-out w-[90vw] md:w-auto flex justify-center ${activeTimelineMarker ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                                {activeTimelineMarker && (
                                    <div className="bg-black/90 backdrop-blur-md border border-white/20 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 w-full max-w-[280px] md:min-w-[240px]">
                                        <img src={timelineData[activeTimelineMarker].logo} alt="logo" className="w-8 h-8 rounded-full bg-white object-cover border border-white/10 shrink-0" onError={(e) => e.currentTarget.style.display = 'none'} />
                                        <div className="text-left overflow-hidden">
                                            <p className="text-[10px] uppercase tracking-wider text-white/50 font-semibold truncate">{timelineData[activeTimelineMarker].org}</p>
                                            <p className="text-xs font-bold text-white truncate">{timelineData[activeTimelineMarker].title}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Graph Background SVG (Responsive) */}
                            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                                    <path d="M0,55 Q25,15 50,55 T100,55" fill="none" stroke="url(#gradient)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#ff63ed" />
                                            <stop offset="100%" stopColor="#00de8d" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>

                            {/* Markers (Aligned to SVG Path) */}
                            {[
                                { id: 1, left: '25%', top: '35%', color: 'bg-blue-400' },
                                { id: 2, left: '50%', top: '55%', color: 'bg-purple-400' },
                                { id: 3, left: '75%', top: '75%', color: 'bg-green-400', animate: true }
                            ].map((marker) => (
                                <div key={marker.id}
                                    className="absolute group z-20 cursor-pointer"
                                    style={{ left: marker.left, top: marker.top, transform: 'translate(-50%, -50%)' }}
                                    onMouseEnter={() => {
                                        setActiveTimelineMarker(marker.id);
                                        const coords = timelineData[marker.id]?.coords;
                                        if (coords) setMapCenter({ lat: coords.lat, lng: coords.lng, zoom: coords.zoom || 12 });
                                    }}
                                    onMouseLeave={() => setActiveTimelineMarker(null)}
                                >
                                    <span className={`block w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] border-1 border-black transition-transform group-hover:scale-150 group-hover:${marker.color}`}></span>
                                    {marker.animate && <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75"></span>}
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[1px] h-0 bg-white/20 group-hover:h-4 transition-all duration-300"></div>
                                </div>
                            ))}

                            <div className="absolute bottom-1 left-2 md:bottom-2 md:left-4 flex items-center gap-2">
                                <span className="text-[9px] md:text-[10px] text-white/40 uppercase tracking-widest">
                                    Journey Timeline
                                </span>
                            </div>
                            
                            {/* Time Spent Text */}
                            <div className="absolute bottom-1 right-2 md:bottom-2 md:right-4 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                <span className="text-[9px] md:text-[10px] text-white/40 uppercase tracking-widest">
                                    Dev Time — <span className="text-white/60 font-mono">{inlineTime}</span>
                                </span>
                            </div>

                        </div>
                    </section>

                    {/* --- Box 3: Ticker (Bottom - Spans 3 cols) --- */}
                    <div className="shrink-0 h-48 md:h-auto bg-[#161617] border border-white/10 rounded-xl overflow-hidden shadow-md relative group flex items-center w-full md:col-span-3">
                        <div className="absolute left-0 top-0 w-16 md:w-32 h-full bg-gradient-to-r from-[#161617] to-transparent z-20 pointer-events-none"></div>
                        <div className="absolute right-0 top-0 w-16 md:w-32 h-full bg-gradient-to-l from-[#161617] to-transparent z-20 pointer-events-none"></div>

                        <div className="flex gap-4 animate-ticker group-hover:[animation-play-state:paused] w-max h-full items-center pl-4">
                            {[...projects, ...projects, ...projects].map((item, index) => (
                                <div key={index} className="relative h-full aspect-video bg-black/40 border-r border-white/5 overflow-hidden group/item min-w-[200px] md:min-w-[auto]">
                                    <img src={item.img} alt={item.title} className="w-full h-full object-cover opacity-60 group-hover/item:opacity-100 transition-opacity duration-300"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('bg-white/5'); }}
                                    />
                                    <div className="absolute bottom-0 left-0 w-full p-3 md:p-4 bg-gradient-to-t from-black/90 to-transparent">
                                        <p className="text-sm md:text-lg font-medium text-white/90">{item.title}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </main>

            <style jsx global>{`
                @keyframes ticker {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
                .animate-ticker {
                    animation: ticker 40s linear infinite;
                    will-change: transform;
                }
                .group:hover .animate-ticker {
                    animation-play-state: paused;
                }
                
                /* HIDE LEAFLET & CARTO WATERMARKS */
                .leaflet-control-attribution, 
                .leaflet-control-container .leaflet-bottom.leaflet-right {
                    display: none !important;
                }
            `}</style>
        </div>
    );
}