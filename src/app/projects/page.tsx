"use client";
import { useState, useMemo } from "react";
import DropBar from "../components/DropBar";
import LoginModal from "../components/LoginModal";
import { ArrowUpRight } from "lucide-react"; 

export default function Project() {
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("All");

    const projects = [
        {
            id: 1,
            title: "E-Commerce Dash",
            description: "Admin dashboard for managing products.",
            category: "Web App",
            image: "/projects/p1.gif",
            status: "Completed",
            link: "#"
        },
        {
            id: 2,
            title: "SaaS Landing",
            description: "Modern landing page for SaaS.",
            category: "Landing Page",
            image: "/projects/p2.gif",
            status: "Completed",
            link: "#"
        },
        {
            id: 3,
            title: "AI Chat Interface",
            description: "Multi-model AI chat application.",
            category: "AI/ML",
            image: "/projects/p3.gif",
            status: "In Progress",
            link: "#"
        },
        {
            id: 4,
            title: "Crypto Wallet",
            description: "Digital wallet for crypto.",
            category: "Web App",
            image: "/projects/p4.gif",
            status: "Completed",
            link: "#"
        },
        {
            id: 5,
            title: "Portfolio 3D",
            description: "Interactive 3D map visualization.",
            category: "Portfolio",
            image: "/projects/p5.gif",
            status: "Completed",
            link: "#"
        },
        {
            id: 6,
            title: "Business System",
            description: "CRM and inventory features.",
            category: "Web App",
            image: "/projects/p1.gif",
            status: "In Progress",
            link: "#"
        }
    ];

    const categories = ["All", "Web App", "Landing Page", "AI/ML", "Portfolio"];

    // Calculate counts for the badges
    const getCategoryCount = (cat : string) => {
        if (cat === "All") return projects.length;
        return projects.filter(p => p.category === cat).length;
    };

    const filteredProjects = selectedCategory === "All"
        ? projects
        : projects.filter(p => p.category === selectedCategory);

    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            {/* Dark theme text fix for Dropbar container if needed */}
            <div className="fixed top-0 left-0 right-0 w-full z-50 bg-[#0f0f10] text-white">
                <DropBar />
            </div>

            {/* UPDATED: Changed max-w-[1400px] to max-w-[1600px] to match main page */}
            <main className="max-w-[1600px] mx-auto px-4 md:px-8 py-12 pt-20">
                
                {/* --- Header Section --- */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                    {/* --- Filter Pills (The Framer Style) --- */}
                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`
                                    group flex items-center gap-3 pl-4 pr-1 py-1 rounded-[30px] border transition-all duration-300
                                    ${selectedCategory === category
                                        ? "bg-[#1A1B1C]/40 border-white/10 text-white"
                                        : "bg-transparent border-transparent text-white/40 hover:bg-[#1A1B1C]/20"
                                    }
                                `}
                            >
                                <span className="text-sm font-medium tracking-wide">
                                    {category === "All" ? "Dashboard" : category}
                                </span>
                                <span className={`
                                    flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold
                                    ${selectedCategory === category
                                        ? "bg-[#1A1B1C] text-white"
                                        : "bg-[#1A1B1C]/20 text-white/40 group-hover:bg-[#1A1B1C]/40"
                                    }
                                `}>
                                    {getCategoryCount(category)}
                                </span>
                            </button>
                        ))}
                    </div>
                </header>


                {/* --- Projects Grid --- */}
                <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <a
                            href={project.link}
                            key={project.id}
                            className="group relative block bg-[#1A1B1C] border border-white/5 rounded-[24px] overflow-hidden hover:border-white/10 transition-all duration-500"
                        >
                            <div className="p-4 h-full flex flex-col justify-between aspect-[4/3] md:aspect-[3/4] lg:aspect-[4/3]">
                                
                                {/* Top Label */}
                                <div className="mb-4">
                                    <span className="text-[10px] font-medium uppercase tracking-widest text-white/40">
                                        {project.category}
                                    </span>
                                </div>

                                {/* Image Area */}
                                <div className="relative flex-grow w-full rounded-[16px] overflow-hidden bg-black/20 mb-4">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                                        onError={(e) => {
                                            e.currentTarget.src = "https://placehold.co/600x400/1a1b1c/FFF?text=Project";
                                        }}
                                    />
                                    
                                    {/* Status Badge (Overlay) */}
                                    <div className="absolute top-3 right-3">
                                         <div className={`w-2 h-2 rounded-full ${
                                           project.status === "Completed" ? "bg-green-500" : "bg-yellow-500"
                                         } shadow-[0_0_10px_rgba(0,0,0,0.5)]`}></div>
                                    </div>
                                </div>

                                {/* Bottom Bar (Title + Discover Pill) */}
                                <div className="flex items-center justify-between">
                                    <h3 className="text-white/90 font-medium text-lg tracking-tight">
                                        {project.title}
                                    </h3>

                                    {/* The "Discover" Button Pill */}
                                    <div className="relative overflow-hidden rounded-full bg-black/40 backdrop-blur-md border border-white/10 pl-4 pr-1 py-1 flex items-center gap-3 transition-all duration-300 group-hover:bg-white/10 group-hover:border-white/20">
                                        <span className="text-xs text-white/80 font-medium">Discover</span>
                                        <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center transform transition-transform duration-300 group-hover:rotate-45">
                                            <ArrowUpRight className="w-4 h-4 text-black" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </a>
                    ))}
                </section>

                {/* --- Empty State --- */}
                {filteredProjects.length === 0 && (
                    <div className="text-center py-24 border border-dashed border-white/10 rounded-[30px]">
                        <p className="text-white/40 text-lg">No projects found in this category.</p>
                    </div>
                )}
            </main>

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
            />
        </div>
    );
}