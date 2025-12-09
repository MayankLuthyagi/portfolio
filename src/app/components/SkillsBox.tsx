"use client";

import { useState } from "react";

interface SkillData {
    key: string;
    title: string;
    details: string;
    score: number;
    gradient: string;
}

interface SkillsBoxProps {
    skillsData: SkillData[];
}

export default function SkillsBox({ skillsData }: SkillsBoxProps) {
    const [selectedSkill, setSelectedSkill] = useState(skillsData[0]);

    return (
        <section className="relative bg-[#161617] border border-white/10 rounded-xl flex flex-col md:col-span-1 w-full overflow-hidden">
            
            {/* Header */}
            <div className="p-3 border-b border-white/5 flex items-center justify-between bg-[#161617]">
                <div className="flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 18 18" fill="none" className="text-white/80">
                        <path fillRule="evenodd" clipRule="evenodd" d="M2 2H16V16H2V2ZM0 0V18H18V0H0ZM4 4H14V14H4V4Z" fill="currentColor" />
                        <rect x="6" y="6" width="6" height="6" fill="currentColor" fillOpacity="0.5" />
                    </svg>
                    <span className="text-[10px] font-semibold tracking-widest text-white/60 uppercase">
                        Skill
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-col md:grid md:grid-cols-[1.2fr_1fr]">

                {/* Left Skill List */}
                <div className="flex flex-col border-b md:border-b-0 md:border-r border-white/5 p-2 space-y-1">
                    {skillsData.map((skill) => (
                        <button
                            title={`${skill.title} proficiency: ${skill.score}%`}
                            key={skill.key}
                            onClick={() => setSelectedSkill(skill)}
                            className={`w-full group flex items-center justify-between p-1 rounded-sm transition-all duration-200 border ${
                                selectedSkill.key === skill.key
                                    ? "bg-white/5 border-white/10"
                                    : "border-transparent hover:bg-white/5"
                            }`}
                        >
                            <span
                                className={`text-[11px] font-medium transition-colors ${
                                    selectedSkill.key === skill.key
                                        ? "text-white"
                                        : "text-white/60 group-hover:text-white/90"
                                }`}
                            >
                                {skill.title}
                            </span>

                            <div className="w-12 h-1 bg-white/5 rounded-full relative overflow-hidden ml-2 shrink-0">
                                <div
                                    className={`absolute top-0 left-0 h-full bg-gradient-to-r ${skill.gradient} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                                    style={{ width: `${skill.score}%` }}
                                />
                            </div>
                        </button>
                    ))}
                </div>

                {/* Right Details Panel */}
                <div className="bg-black/20 p-3 flex flex-col">
                    <h3 className="text-[10px] uppercase tracking-widest text-white/40 mb-3 pb-2 border-b border-white/5">
                        {selectedSkill.title} Tools
                    </h3>

                    <div className="space-y-2">
                        {selectedSkill.details
                            .split(/,\s*|\.\s*/)
                            .filter(Boolean)
                            .map((tool, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-2 animate-in fade-in slide-in-from-left-2 duration-300"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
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
    );
}
