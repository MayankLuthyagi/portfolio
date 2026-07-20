"use client";

import { useState, useEffect } from "react";
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';

const MapClient = dynamic(() => import('@/src/components/stats/MapClient'), { ssr: false });

interface TimelineItem {
    title: string;
    org: string;
    logo: string;
    coords?: { lat: number; lng: number; zoom?: number };
    address?: string;
    mapsUrl?: string;
}

interface JourneyBoxProps {
    timelineData: Record<number, TimelineItem>;
}

export default function JourneyBox({ timelineData }: JourneyBoxProps) {
    const currentMarkerId = 4;
    const [isMapHovered, setIsMapHovered] = useState(false);
    const [activeTimelineMarker, setActiveTimelineMarker] = useState<number | null>(currentMarkerId);
    const [mapCenter, setMapCenter] = useState({ lat: 28.3917351, lng: 77.2978455, zoom: 15 });
    const [showMapModal, setShowMapModal] = useState(false);
    const [destination, setDestination] = useState<string>('');
    const [org, setOrg] = useState<string>('');
    const [address, setAddress] = useState<string>('');
    const [mapsUrl, setMapsUrl] = useState<string>('');
    const [lastClickedMarker, setLastClickedMarker] = useState<number | null>(null);
    const [timeData, setTimeData] = useState({ years: 0, months: 0, days: 0, hours: 0, minutes: 0 });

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

    const inlineTime = `${timeData.years}Y ${timeData.months}M ${timeData.days}D ${timeData.hours}H ${timeData.minutes}M`;

    return (
        <>
            <section className="relative bg-[#161617] border border-white/10 rounded-xl shadow-md overflow-hidden flex flex-col lg:col-span-1 h-full z-0">
                <div className="p-3 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#161617] z-10">
                    <div className="flex items-center gap-2">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white/80">
                            <path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="text-[10px] font-semibold tracking-widest text-white/60 uppercase">Journey</span>
                    </div>
                </div>

                <div className="flex-grow flex flex-col relative w-full h-full overflow-hidden bg-[#0f0f10]">
                    <div className="h-[75%] w-full relative">
                        <div className="absolute inset-0 w-full h-full z-0">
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
                        {/* Info Card - Display on map */}
                        {activeTimelineMarker && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 w-[90%] lg:w-auto flex justify-center pointer-events-none">
                                <div className="bg-black/90 backdrop-blur-md border border-white/20 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 w-full max-w-[280px] lg:min-w-[240px]">
                                    <img src={timelineData[activeTimelineMarker].logo} alt="logo" className="w-8 h-8 rounded-full bg-white object-cover border border-white/10 shrink-0" onError={(e) => e.currentTarget.style.display = 'none'} />
                                    <div className="text-left overflow-hidden">
                                        <p className="text-[10px] uppercase tracking-wider text-white/50 font-semibold truncate">{timelineData[activeTimelineMarker].org}</p>
                                        <p className="text-xs font-bold text-white truncate">{timelineData[activeTimelineMarker].title}</p>
                                        {timelineData[activeTimelineMarker].address && (
                                            <p className="text-[10px] text-white/45 truncate">{timelineData[activeTimelineMarker].address}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="relative z-20 w-full h-full pointer-events-none">
                            {isMapHovered && (
                                <div className="absolute left-1/2 top-[5%] -translate-x-1/2 w-[90%] lg:w-[60%] max-w-[280px] z-30 pointer-events-auto">
                                    <div className="bg-black/60 backdrop-blur-md border border-white/20 p-2 rounded-xl shadow-2xl text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="flex justify-center gap-2 mb-2">
                                            <img src="/logo/luneblaze.webp" alt="company" className="h-8 rounded-sm object-cover" />
                                        </div>
                                        <p className="text-xs text-white/80 mb-3">AI-powered accreditation SaaS.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="h-[25%] w-full relative bg-[#161617] border-t border-white/10">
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
                        {[
                            { id: 1, left: '25%', top: '35%', color: 'bg-blue-400' },
                            { id: 2, left: '50%', top: '55%', color: 'bg-purple-400' },
                            { id: 3, left: '73%', top: '75%', color: 'bg-green-400' },
                            { id: 4, left: '88%', top: '70%', color: 'bg-cyan-400', animate: true }
                        ].map((marker) => (
                            <div key={marker.id}
                                className="absolute group z-20 cursor-pointer"
                                style={{ left: marker.left, top: marker.top, transform: 'translate(-50%, -50%)' }}
                                onMouseEnter={() => {
                                    setActiveTimelineMarker(marker.id);
                                    const coords = timelineData[marker.id]?.coords;
                                    if (coords) setMapCenter({ lat: coords.lat, lng: coords.lng, zoom: coords.zoom || 12 });
                                }}
                                onMouseLeave={() => {
                                    if (lastClickedMarker === marker.id) return;                                    
                                    setActiveTimelineMarker(currentMarkerId);
                                    const coords = timelineData[currentMarkerId]?.coords;
                                    if (coords) setMapCenter({ lat: coords.lat, lng: coords.lng, zoom: coords.zoom || 13 });
                                }}
                                onClick={() => {
                                    const item = timelineData[marker.id];
                                    const coords = item?.coords;
                                    if (coords) setMapCenter({ lat: coords.lat, lng: coords.lng, zoom: coords.zoom || 13 });
                                    setDestination(item?.title || '');
                                    setOrg(item?.org || '');
                                    setAddress(item?.address || '');
                                    setMapsUrl(item?.mapsUrl || '');
                                    setLastClickedMarker(marker.id);
                                    setActiveTimelineMarker(marker.id);
                                    setShowMapModal(true);
                                }}
                            >
                                <span className={`block w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] border-1 border-black transition-transform group-hover:scale-150 group-hover:${marker.color}`}></span>
                                {marker.animate && <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-75"></span>}
                                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[1px] h-0 bg-white/20 group-hover:h-4 transition-all duration-300"></div>
                            </div>
                        ))}
                        {/* Map Modal is rendered via portal to escape stacking contexts */}
                        <div className="absolute bottom-1 right-2 md:bottom-2 md:left-4 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-[9px] md:text-[10px] text-white/40 uppercase tracking-widest">Dev Time — <span className="text-white/60 font-mono">{inlineTime}</span></span>
                        </div>
                    </div>
                </div>
            </section>
            {showMapModal && typeof document !== 'undefined' && createPortal(
                <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowMapModal(false); setLastClickedMarker(null); }} />
                    <div className="relative w-full max-w-4xl h-[80vh] bg-[#0f0f10] rounded-xl border border-white/10 shadow-2xl overflow-hidden z-[100000]">
                        <button onClick={() => { setShowMapModal(false); setLastClickedMarker(null); }} aria-label="Close map modal" title="Close" className="absolute top-3 right-3 z-[100010] pointer-events-auto p-2 bg-white/10 hover:bg-white/20 rounded-full text-white drop-shadow-lg cursor-pointer transition">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                        </button>
                        <div className="p-4 z-40 flex items-start gap-3">
                            <div className="flex-1">
                                <label className="text-xs text-white/60 mb-1 block">{destination} - {org}</label>
                                {address && <p className="text-[11px] text-white/45 mb-1">{address}</p>}
                                <a
                                className="text-xs text-blue-400 mb-1 inline-flex items-center gap-1 cursor-pointer"
                                href={mapsUrl || `https://www.google.com/maps/search/?api=1&query=${mapCenter.lat},${mapCenter.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                >
                                Open in Google Maps <span>↗</span>
                                </a>
                            </div>
                        </div>
                        <div className="w-full h-[calc(100%-56px)]">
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
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}
