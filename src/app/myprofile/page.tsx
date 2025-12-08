"use client";
import { useState } from "react";
import DropBarSplit from "../components/DropBarSplit";
import LoginModal from "../components/LoginModal";
import BookingModal from "../../components/BookingModal";

export default function MyProfile() {
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const profileData = {
        name: "Mayank Luthyagi",
        role: "Full Stack Developer",
        email: "info@mayankluthyagi.com",
        location: "Faridabad, India",
        oneLiner: "Building fast, end‑to‑end web apps with Next.js, Node.js, Spring Boot, and PHP frameworks.",
        about: "I'm a 23‑year‑old full stack developer with around 1 year of experience building real products. I enjoy turning raw ideas into working dashboards, tools, and websites that actually ship.",
        status: "Full Stack Developer at Luneblaze",
        availability: "Available for: portfolio & business websites, e‑commerce, SaaS dashboards, automation tools, and cloud deployment.",

        skillGroups: {
            "Frontend": ["React", "Next.js", "Tailwind CSS", "Dashboard UIs", "Landing Pages"],
            "Backend": ["Node.js", "PHP (Laravel, CakePHP)", "REST APIs", "Schedulers"],
            "Database": ["SQL (MySQL/Postgres)", "Schema Design", "Relations"],
            "Cloud & DevOps": ["Vercel", "Netlify", "AWS (EC2/S3)", "CI/CD"],
            "Tools": ["GitHub", "Notion", "JSON Tools", "Figma"]
        },

        experience: [
            {
                id: 1,
                role: "Full Stack Developer",
                company: "Luneblaze",
                period: "Jan 2025 – Present",
                description: "Built and maintained Next.js frontends and Node.js/PHP backends for education products, improving performance and reliability."
            },
        ],

        education: [
            {
                degree: "Master of Computer Application (MCA)",
                school: "JC Bose University",
                year: "2023 - 2025"
            },
            {
                degree: "Bachelor of Computer Application (BCA)",
                school: "MDU",
                year: "2019 - 2022"
            }
        ],

        projects: [
            {
                title: "Email Scheduler SaaS",
                desc: "An automated email scheduling tool for marketing campaigns.",
                stack: "Node.js, Cron, MongoDB",
                link: "#"
            },
            {
                title: "Business Dashboard",
                desc: "Analytics dashboard with real-time data visualization.",
                stack: "Next.js, Tailwind, ApexCharts",
                link: "#"
            },
            {
                title: "Luneblaze Platform",
                desc: "Core feature development for the educational social network.",
                stack: "PHP, Laravel, MySQL",
                link: "#"
            }
        ]
    };

    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            {/* 1. Nav is FIXED. It stays at the top. */}
            <div className="fixed top-0 left-0 right-0 w-full z-50">
                <DropBarSplit />
            </div>

            {/* 2. Added pt-16 (padding-top) to account for the fixed header height 
                   so content isn't hidden behind it. */}
            <div className="flex flex-col md:flex-row flex-1">

                <div className="w-full md:w-1/2 bg-[#0f0f10] text-white p-8 md:p-16 flex flex-col justify-center md:sticky md:top-16 md:h-[calc(100vh-4rem)] z-10">
                    <div className="max-w-md mx-auto md:mx-0 pt-10 md:pt-0">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                            {profileData.name}
                        </h1>
                        <h2 className="text-xl text-zinc-400 font-medium mb-6">
                            {profileData.role}
                        </h2>

                        <div className="relative pl-4 border-l-2 border-zinc-700 mb-8">
                            <p className="text-zinc-300 text-lg leading-relaxed">
                                {profileData.oneLiner}
                            </p>
                        </div>

                        {/* Status Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700 text-sm text-zinc-300 mb-8">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            {profileData.status}
                        </div>

                        {/* Location & Contact */}
                        <div className="flex flex-col gap-3 text-zinc-400">
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                {profileData.location}
                            </div>
                            <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                {profileData.email}
                            </div>
                        </div>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="mt-10 px-8 py-3 bg-white text-black font-semibold rounded-lg hover:bg-zinc-200 transition-all w-full md:w-auto"
                        >
                            Book a Call
                        </button>
                    </div>
                </div>

                {/* RIGHT SIDE - Scrollable */}
                <div className="w-full md:w-1/2 bg-white text-[#0c131b] p-8 md:p-16">
                    <div className="max-w-xl mx-auto md:mx-0 pt-10 md:pt-20">
                        <section className="mb-16">
                            <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-6">About</h3>
                            <p className="text-xl md:text-2xl font-light leading-relaxed text-zinc-800">
                                {profileData.about}
                            </p>
                            <p className="mt-4 text-zinc-600 font-medium bg-zinc-50 p-4 rounded-lg border border-zinc-100">
                                {profileData.availability}
                            </p>
                        </section>

                        <hr className="border-zinc-100 mb-16" />

                        {/* Experience Section */}
                        <section className="mb-16">
                            <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">Work Experience</h3>
                            <div className="space-y-12">
                                {profileData.experience.map((exp) => (
                                    <div key={exp.id} className="group">
                                        <div className="flex flex-col md:flex-row md:items-baseline justify-between mb-2">
                                            <h4 className="text-xl font-bold text-zinc-900 group-hover:text-blue-600 transition-colors">
                                                {exp.company}
                                            </h4>
                                            <span className="text-sm text-zinc-500 font-mono">{exp.period}</span>
                                        </div>
                                        <div className="text-zinc-800 font-medium mb-2">{exp.role}</div>
                                        <p className="text-zinc-600 leading-relaxed">
                                            {exp.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <hr className="border-zinc-100 mb-16" />
                        {/* Skills Section */}
                        <section className="mb-16">
                            <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">Tech Stack</h3>
                            <div className="space-y-8">
                                {Object.entries(profileData.skillGroups).map(([category, skills]) => (
                                    <div key={category}>
                                        <h4 className="text-sm font-semibold text-zinc-900 mb-3">{category}</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {skills.map((skill, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-3 py-1.5 text-sm bg-white border border-zinc-200 text-zinc-700 rounded-md shadow-sm"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Education */}
                        <section className="mb-10">
                            <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">Education</h3>
                            <div className="space-y-6">
                                {profileData.education.map((edu, idx) => (
                                    <div key={idx} className="flex justify-between items-center border-b border-zinc-100 pb-4 last:border-0">
                                        <div>
                                            <div className="font-semibold text-zinc-900">{edu.degree}</div>
                                            <div className="text-sm text-zinc-500">{edu.school}</div>
                                        </div>
                                        <div className="text-sm font-mono text-zinc-400">{edu.year}</div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="pt-10 border-t border-zinc-100 text-zinc-400 text-sm">
                            © {new Date().getFullYear()} Mayank Luthyagi. All rights reserved.
                        </div>
                    </div>
                </div>
            </div>

            <BookingModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
            />
        </div>
    );
}