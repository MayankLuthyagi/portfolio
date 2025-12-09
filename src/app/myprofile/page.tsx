"use client";
import { useState } from "react";
import DropBarSplit from "../components/DropBarSplit";
import ProfileSidebar from "../components/ProfileSidebar";
import LoginModal from "../components/LoginModal";
import BookingModal from "../../components/BookingModal";
import ProfileContent from "../components/ProfileContent";

export default function MyProfile() {
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const profileData = {
        name: "Mayank Luthyagi",
        role: "Full Stack Developer",
        email: "info@mayankluthyagi.com",
        location: "Delhi NCR, India",
        oneLiner:
            "Building fast, end-to-end web apps with Next.js, Node.js, Spring Boot, and PHP frameworks.",
        about:
            "I'm a 23-year-old full stack developer with around 1 year of experience building real products. I enjoy turning raw ideas into working dashboards, tools, and websites that actually ship.",
        status: "Full Stack Developer at Luneblaze",
        availability:
            "Available for: portfolio & business websites, e-commerce, SaaS dashboards, automation tools, and cloud deployment.",

        skillGroups: {
            Frontend: ["React.js", "Next.js", "Tailwind CSS", "HTML", "JavaScript", "TypeScript"],
            Backend: ["Next.js", "Node.js", "PHP (Laravel, CakePHP)", "REST APIs", "Spring Boot"],
            Database: ["SQL (MySQL/Postgres)", "Schema Design", "MongoDB", "Redis"],
            "Cloud & DevOps": ["Vercel", "Netlify", "AWS (EC2/S3)", "CI/CD", "Docker"],
            Tools: ["GitHub", "Notion", "JSON Tools", "Figma"],
        },

        experience: [
            {
                id: 1,
                role: "Full Stack Developer",
                company: "Luneblaze",
                period: "Jan 2025 – Present",
                description:
                    "Built and maintained Next.js frontends and Node.js/PHP backends for education products, improving performance and reliability.",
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
            <div className="flex flex-col md:flex-row flex-1 pt-16">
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
