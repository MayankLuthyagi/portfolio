"use client";

import { useState, useEffect } from "react";
import dynamic from 'next/dynamic';
import Link from "next/link";
import DropBar from "../app/components/DropBar";
import BookingModal from "../components/BookingModal";

// --- FIX: MOVE DYNAMIC IMPORT OUTSIDE THE COMPONENT ---
const MapClient = dynamic(() => import('./components/MapClient'), { ssr: false });

// --- OPTIMIZATION: MOVE STATIC DATA OUTSIDE ---
const timelineData: Record<number, { title: string; org: string; logo: string; coords?: { lat: number; lng: number; zoom?: number } }> = {
    1: {
        title: "Bachelor of Computer Application",
        org: "MDU Rohtak (2019-22)",
        logo: "/logo/mdu_logo.png",
        coords: { lat: 28.8770, lng: 76.6211, zoom: 13 }
    },
    2: {
        title: "Master of Computer Application",
        org: "JC Bose University (2023-25)",
        logo: "/logo/jcbose_logo.png",
        coords: { lat: 28.364546, lng: 77.317513, zoom: 13 }
    },
    3: {
        title: "Full Stack Developer",
        org: "Luneblaze (2025-Present)",
        logo: "/logo/luneblaze_logo.png",
        coords: { lat: 28.3755221, lng: 77.326174, zoom: 13 }
    }
};

const projects = [
    { id: 1, img: "/projects/p1.gif", title: "E-Commerce Dashboard" },
    { id: 2, img: "/projects/p2.gif", title: "SaaS Landing Page" },
    { id: 3, img: "/projects/p3.gif", title: "AI Chat Interface" },
    { id: 4, img: "/projects/p4.gif", title: "Crypto Wallet App" },
    { id: 5, img: "/projects/p5.gif", title: "Portfolio 3D Map" },
];

const skillsData = [
    {
        key: 'Websites',
        title: 'Websites & Landing Pages',
        details: 'Modern marketing websites, High-converting landing pages, Fully responsive layouts.',
        score: 90,
        gradient: 'from-[#dfe300] via-[#00c37b] to-[#40c676]',
    },
    {
        key: 'WebApps',
        title: 'Web Apps & Dashboards',
        details: 'Custom admin panels & CRMs, E-commerce dashboards, Role-based access & auth flows.',
        score: 85,
        gradient: 'from-[#ff79fb] to-[#03c37b]',
    },
    {
        key: 'Automation',
        title: 'Automation & Integrations',
        details: 'Automate manual workflows, Payment & email integrations, API & third-party tools.',
        score: 80,
        gradient: 'from-[#ff7afb] to-[#ff7d6a]',
    },
    {
        key: 'Performance',
        title: 'Speed & Performance',
        details: 'Core Web Vitals improvements, Image & asset optimization, Lighthouse-friendly setups.',
        score: 85,
        gradient: 'from-[#a86bd6] to-[#ff79fb]',
    },
    {
        key: 'Architecture',
        title: 'Architecture & Security',
        details: 'Scalable app structure, Secure authentication, API & data protection best practices.',
        score: 75,
        gradient: 'from-[#ff7d69] to-[#ffa94f]',
    },
    {
        key: 'Care',
        title: 'Care & Maintenance',
        details: 'Ongoing updates & fixes, Regular backups & monitoring, Small feature improvements.',
        score: 80,
        gradient: 'from-[#ffaa4f] to-[#dfe300]',
    },
    {
        key: 'Collaboration',
        title: 'Process & Collaboration',
        details: 'Clear communication & updates, Notion / docs planning, GitHub-based workflow.',
        score: 90,
        gradient: 'from-[#00c37b] to-[#dfe300]',
    },
];


const services = [
    "Portfolio Websites",
    "E‑commerce Websites",
    "SaaS Development",
    "Business Websites",
    "Landing Pages",
    "Cloud Management",
    "Website Maintenance",
    "Performance Optimization",
    "Automation & Workflows",
    "Digital Marketing"
];

export default function Home() {
    // --- BOX 1: HERO SERVICES LOGIC ---
    const [serviceIndex, setServiceIndex] = useState(0);
    const [isFading, setIsFading] = useState(false);
    const [textPosition, setTextPosition] = useState({ top: '20%', left: '10%' });

    // --- BOOKING MODAL STATE ---
    const [isModalOpen, setIsModalOpen] = useState(false);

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
    }, []);

    const currentService = services[serviceIndex];

    // --- MAP & TIMELINE STATE ---
    const [isMapHovered, setIsMapHovered] = useState(false);
    const [activeTimelineMarker, setActiveTimelineMarker] = useState<number | null>(null);
    const [mapCenter, setMapCenter] = useState({ lat: 22.9734, lng: 78.6569, zoom: 5 });

    // --- TIME LOGIC ---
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

    // --- SKILLS STATE ---
    const [selectedSkill, setSelectedSkill] = useState(skillsData[0]);



    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            {/* 1. Nav is FIXED. It stays at the top. */}
            <div className="fixed top-0 left-0 right-0 w-full z-[100] text-white">
                <DropBar />
            </div>

            <main className="flex-grow p-4 overflow-y-auto md:overflow-hidden md:h-screen pt-20">
                <div className="flex flex-col gap-4 md:grid md:grid-cols-3 md:grid-rows-[55%_auto] md:h-full max-w-[1600px] mx-auto bg-[#0f0f10]">
                    {/* --- Box 1: Map (Top Left) --- */}
                    <section className="relative bg-[#161617] border border-white/10 rounded-xl shadow-md overflow-hidden flex flex-col md:col-span-1 h-[500px] md:h-full z-0">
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

                            <div className="h-[25%] w-full relative bg-[#161617] border-t border-white/10">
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
                                <div className="absolute bottom-1 right-2 md:bottom-2 md:left-4 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                    <span className="text-[9px] md:text-[10px] text-white/40 uppercase tracking-widest">Dev Time — <span className="text-white/60 font-mono">{inlineTime}</span></span>
                                </div>
                            </div>
                        </div>
                    </section>
                    {/* --- Box 2: Hero (Top Middle) --- */}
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

                    {/* --- Box 3: Skills (Top Right) --- */}
                    <section className="relative bg-[#161617] border border-white/10 rounded-xl flex flex-col md:col-span-1 h-[500px] md:h-full overflow-hidden z-0">
                        <div className="p-3 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#161617] z-10">
                            <div className="flex items-center gap-2">
                                <svg width="14" height="14" viewBox="0 0 18 18" fill="none" className="text-white/80">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M2 2H16V16H2V2ZM0 0V18H18V0H0ZM4 4H14V14H4V4Z" fill="currentColor" />
                                    <rect x="6" y="6" width="6" height="6" fill="currentColor" fillOpacity="0.5" />
                                </svg>
                                <span className="text-[10px] font-semibold tracking-widest text-white/60 uppercase">Skill</span>
                            </div>
                        </div>

                        <div className="flex-grow flex flex-col md:grid md:grid-cols-[1.3fr_1fr] h-full overflow-hidden">
                            <div className="flex flex-col justify-center h-full border-r border-white/5 p-2 space-y-1">
                                {skillsData.map((skill) => (
                                    <button
                                        title={`${skill.title} proficiency: ${skill.score}%`}
                                        key={skill.key}
                                        onClick={() => setSelectedSkill(skill)}
                                        className={`w-full group flex items-center justify-between p-1 rounded-sm transition-all duration-200 border ${selectedSkill.key === skill.key ? 'bg-white/5 border-white/10' : 'border-transparent hover:bg-white/5'}`}
                                    >
                                        <span className={`text-[11px] font-medium transition-colors ${selectedSkill.key === skill.key ? 'text-white' : 'text-white/60 group-hover:text-white/90'}`}>
                                            {skill.title}
                                        </span>
                                        <div className="w-12 h-1 bg-white/5 rounded-full relative overflow-hidden ml-2">
                                            <div
                                                className={`absolute top-0 left-0 h-full bg-gradient-to-r ${skill.gradient} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                                                style={{ width: `${skill.score}%` }}
                                            ></div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                            <div className="bg-black/20 overflow-y-auto custom-scrollbar p-3 flex flex-col">
                                <h3 className="text-[10px] uppercase tracking-widest text-white/40 mb-3 pb-2 border-b border-white/5">
                                    {selectedSkill.title} Tools
                                </h3>
                                <div className="space-y-3">
                                    {selectedSkill.details.split(/,\s*|\.\s*/).filter(Boolean).map((tool, index) => (
                                        <div key={index} className="flex items-start gap-2 animate-in fade-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                                            <span className="text-[#03c37b] text-[10px] mt-0.5">▹</span>
                                            <p className="text-[11px] text-white/70 leading-relaxed font-mono">
                                                {tool.trim()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* --- BOTTOM ROW SPLIT --- */}

                    {/* Left Side: Projects (Takes 2/3rds) - Clickable Link */}
                    <Link
                        href="/projects"
                        className="shrink-0 h-56 md:h-auto bg-[#161617] border border-white/10 rounded-xl overflow-hidden shadow-md relative group flex items-center w-full md:col-span-2 cursor-pointer hover:border-white/20 transition-colors z-0"
                    >
                        {/* Overlay text on hover to indicate action */}
                        <div className="absolute inset-0 z-30 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                            <span className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-xs font-medium text-white tracking-widest uppercase">View All Projects</span>
                        </div>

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
                    </Link>

                    {/* Right Side: Contact (Takes 1/3rd) */}
                    <div className="shrink-0 h-56 md:h-auto bg-[#161617] border border-white/10 rounded-xl overflow-hidden shadow-md flex flex-col md:col-span-1 p-6 justify-between relative group hover:border-white/20 transition-colors z-0">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2 h-2 rounded-full bg-[#00c37b]"></span>
                                <span className="text-xs uppercase tracking-widest text-white/40">Get in touch</span>
                            </div>
                            <h2 className="text-2xl font-light text-white mb-1">Let's build something.</h2>
                            <p className="text-xs text-white/50 max-w-[80%]">Have an idea? Let's discuss your next digital product.</p>
                        </div>

                        <div className="flex flex-col gap-3 z-10">
                            <a href="mailto:contact@example.com" className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 text-sm px-4 py-2 rounded flex items-center gap-3 transition-colors">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                    <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <span>info@mayankluthyagi.com</span>
                            </a>
                            <div className="flex gap-2">
                                {/* MODIFIED: onClick handler added to open Modal */}
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex-1 bg-white text-black text-xs font-semibold py-2 rounded hover:bg-gray-200 transition-colors"
                                >
                                    Book a Call
                                </button>
                                <button className="px-3 bg-white/5 border border-white/10 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                                </button>
                                <button className="px-3 bg-white/5 border border-white/10 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            <BookingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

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
                .custom-scrollbar::-webkit-scrollbar {
                    width: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #111;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #333; 
                    border-radius: 2px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #444; 
                }

                .leaflet-control-attribution, 
                .leaflet-control-container .leaflet-bottom.leaflet-right {
                    display: none !important;
                }
            `}</style>
        </div>
    );
}