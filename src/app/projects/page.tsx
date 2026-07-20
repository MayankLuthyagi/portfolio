"use client";

import { useState } from "react";
import Image from "next/image";
import DropBar from "@/src/components/navigation/DropBar";
import LoginModal from "@/src/components/auth/LoginModal";
import { ArrowUpRight } from "lucide-react";
import { projects, projectCategories, type ProjectCategory } from "@/src/lib/projects";

type CategoryFilter = "All" | ProjectCategory;

export default function Project() {
    const [showLoginModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
    const categories: CategoryFilter[] = ["All", ...projectCategories];

    const getCategoryCount = (category: CategoryFilter) => {
        if (category === "All") return projects.length;
        return projects.filter((project) => project.categories.includes(category)).length;
    };

    const filteredProjects = selectedCategory === "All"
        ? projects
        : projects.filter((project) => project.categories.includes(selectedCategory));

    return (
        <div className="min-h-screen bg-[#0f0f10] text-[#1A1B1C] font-sans selection:bg-blue-500/30">
            <div className="fixed top-0 left-0 right-0 w-full z-50 bg-[#0f0f10] text-white">
                <DropBar />
            </div>
            <main className="max-w-[1600px] mx-auto px-4 md:px-8 py-12 pt-20">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`group flex items-center gap-3 pl-4 pr-1 py-1 rounded-[30px] border transition-all duration-300 ${
                                    selectedCategory === category
                                        ? "bg-[#1A1B1C]/40 border-white/10 text-white"
                                        : "bg-transparent border-transparent text-white/40 hover:bg-[#1A1B1C]/20"
                                }`}
                            >
                                <span className="text-sm font-medium tracking-wide">
                                    {category === "All" ? "Dashboard" : category}
                                </span>
                                <span className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold ${
                                    selectedCategory === category
                                        ? "bg-[#1A1B1C] text-white"
                                        : "bg-[#1A1B1C]/20 text-white/40 group-hover:bg-[#1A1B1C]/40"
                                }`}>
                                    {getCategoryCount(category)}
                                </span>
                            </button>
                        ))}
                    </div>
                </header>

                <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <article
                            key={project.id}
                            className="group relative block bg-[#1A1B1C] border border-white/5 rounded-[24px] overflow-hidden hover:border-white/10 transition-all duration-500"
                        >
                            <div className="p-4 h-full flex flex-col justify-between aspect-[4/3] md:aspect-[3/4] lg:aspect-[4/3]">
                                <div className="mb-4 flex flex-wrap gap-x-3 gap-y-1">
                                    {project.categories.map((category) => (
                                        <span
                                            key={category}
                                            className="text-[10px] font-medium uppercase tracking-widest text-white/40"
                                        >
                                            {category}
                                        </span>
                                    ))}
                                </div>

                                <div className="relative flex-grow w-full rounded-[16px] overflow-hidden bg-black/20 mb-4">
                                    <Image
                                        src={project.image}
                                        alt={project.title}
                                        fill
                                        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                                        className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                                    />

                                    <div className="absolute top-3 right-3" title={project.status}>
                                        <div className={`w-2 h-2 rounded-full ${
                                            project.status === "Completed" ? "bg-green-500" : "bg-yellow-500"
                                        } shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="text-white/90 font-medium text-lg tracking-tight">
                                        {project.title}
                                    </h3>

                                    <div className="flex items-center gap-2">
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="relative overflow-hidden rounded-full bg-black/40 backdrop-blur-md border border-white/10 pl-4 pr-1 py-1 flex items-center gap-3 transition-all duration-300 hover:bg-white/10 hover:border-white/20"
                                            aria-label={`Discover ${project.title}`}
                                        >
                                            <span className="text-xs text-white/80 font-medium">Discover</span>
                                            <span className="w-7 h-7 bg-white rounded-full flex items-center justify-center transform transition-transform duration-300 group-hover:rotate-45">
                                                <ArrowUpRight className="w-4 h-4 text-black" />
                                            </span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </section>

                {filteredProjects.length === 0 && (
                    <div className="text-center py-24 border border-dashed border-white/10 rounded-[30px]">
                        <p className="text-white/40 text-lg">No projects found in this category.</p>
                    </div>
                )}
            </main>

            <LoginModal
                isOpen={showLoginModal}
                onClose={() => undefined}
            />
        </div>
    );
}
