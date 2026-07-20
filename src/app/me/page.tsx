"use client";
import { useState } from "react";
import DropBarSplit from "@/src/components/navigation/DropBarSplit";
import ProfileSidebar from "@/src/components/profile/ProfileSidebar";
import LoginModal from "@/src/components/auth/LoginModal";
import BookingModal from "@/src/components/ui/BookingModal";
import ProfileContent from "@/src/components/profile/ProfileContent";

export default function Me() {
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const profileData = {
        name: "Mayank Luthyagi",
        role: "Full Stack Developer",
        email: "info@mayankluthyagi.com",
        oneLiner:
            "Building fast, reliable web apps and SaaS products using Next.js, Node.js, and Spring Boot.",
        about:
            "Full stack developer with 2+ year of experience building production-ready web applications using Next.js, Node.js, Spring Boot, and PHP frameworks. Based in India, focused on building practical products that actually ship and get used.",
        status: "Software Developer at AurionPro",
        availability:
            "Available for: portfolio & business websites, e-commerce, SaaS dashboards, automation tools, and cloud deployment.",

        skillGroups: {
            Frontend: ["React.js", "Next.js", "Tailwind CSS", "HTML", "JavaScript", "TypeScript"],
            Backend: ["Node.js", "PHP (Laravel, CakePHP)", "REST APIs", "Spring Boot"],
            Database: ["SQL (MySQL/Postgres)", "Schema Design", "MongoDB", "Redis"],
            "Cloud & DevOps": ["Vercel", "Netlify", "AWS (EC2/S3)", "CI/CD", "Docker"],
            Tools: ["GitHub", "Notion", "JSON Tools", "Figma"],
        },

        experience: [
            {
                id: 1,
                role: "Software Developer",
                company: "AurionPro",
                period: "June 2026 - Present",
                description: [
                    "Working on the SWM Portal and BWG Portal for municipal operations and waste-management workflows.",
                    "Building production features across APIs, dashboards, and user-facing portal flows with a focus on reliability and usability.",
                ],
            },
            {
                id: 2,
                role: "Full Stack Developer",
                company: "Luneblaze",
                period: "Jan 2025 - June 2026",
                description: [
                    "Built and maintained Next.js frontends and Node.js/PHP backends for learning and assessment platforms used by educational institutes.",
                    "Delivered end-to-end features (DB schema, APIs, and responsive UI), improving dashboard usability and reducing manual workflows for the internal team.",
                ],
            },
        ],

        education: [
            {
                degree: "Master of Computer Application (MCA)",
                school: "JC Bose University",
                year: "2023 - 2025",
            },
            {
                degree: "Bachelor of Computer Application (BCA)",
                school: "MDU",
                year: "2019 - 2022",
            },
        ],
    };

    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            {/* Fixed Navbar */}
            <div className="fixed top-0 left-0 right-0 w-full z-50">
                <DropBarSplit />
            </div>

            {/* Main Layout */}
            <div className="flex flex-col lg:flex-row flex-1">
                {/* LEFT PANEL */}
                <ProfileSidebar profileData={profileData} onBook={() => setIsModalOpen(true)} />

                {/* RIGHT CONTENT */}
                <ProfileContent profileData={profileData} />
            </div>

            <BookingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
            />
        </div>
    );
}
