"use client";

import { useState } from "react";
import DropBar from "@/src/components/navigation/DropBar";
import BookingModal from "@/src/components/ui/BookingModal";
import JourneyBox from "@/src/components/profile/JourneyBox";
import ProfileBox from "@/src/components/profile/ProfileBox";
import SkillsBox from "@/src/components/profile/SkillsBox";
import ProjectsBox from "@/src/components/projects/ProjectsBox";
import ContactBox from "@/src/components/contact/ContactBox";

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
        coords: { lat: 28.4, lng: 77.31, zoom: 13 }
    }
};

const projects = [
    { id: 1, img: "/project_thumbnails/omni.png", title: "Omni" },
    { id: 2, img: "/project_thumbnails/wonderplast_seo.png", title: "Wonderplast SEO" },
    { id: 3, img: "/project_thumbnails/schedular.png", title: "Schedular" },
    { id: 4, img: "/project_thumbnails/nta_portfolio.png", title: "NTA Portfolio" },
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
    // --- BOOKING MODAL STATE ---
    const [isModalOpen, setIsModalOpen] = useState(false);



    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            {/* 1. Nav is FIXED. It stays at the top. */}
            <div className="fixed top-0 left-0 right-0 w-full z-[100] text-white">
                <DropBar />
            </div>

            <main className="flex-grow p-4 overflow-y-auto lg:overflow-hidden lg:h-screen pt-20">
                <div className="flex flex-col gap-4 lg:grid lg:grid-cols-3 lg:grid-rows-[55%_auto] lg:h-full max-w-[1600px] mx-auto bg-[#0f0f10]">
                    {/* --- Box 1: Journey/Map --- */}
                    <div className="h-[450px] lg:h-full">
                        <JourneyBox timelineData={timelineData} />
                    </div>

                    {/* --- Box 2: Profile/Hero --- */}
                    <div className="h-[450px] lg:h-full">
                        <ProfileBox services={services} />
                    </div>

                    {/* --- Box 3: Skills --- */}
                    <div className="h-[450px] lg:h-full">
                        <SkillsBox skillsData={skillsData} />
                    </div>

                    {/* --- BOTTOM ROW SPLIT --- */}

                    {/* Left Side: Projects (Takes 2/3rds) */}
                    <ProjectsBox projects={projects} />

                    {/* Right Side: Contact (Takes 1/3rd) */}
                    <ContactBox onBookCall={() => setIsModalOpen(true)} />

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