"use client";
import React from "react";

type Props = {
    profileData: any;
};

export default function ProfileContent({ profileData }: Props) {
    return (
        <div className="w-full lg:w-1/2 bg-white text-[#0c131b] px-6 py-2 lg:px-16 lg:py-8">
            <div className="max-w-xl mx-auto lg:mx-0 pt-10 lg:pt-20">
                {/* About */}
                <section className="mb-8">
                    <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-6">
                        About
                    </h3>
                    <p className="text-lg sm:text-xl lg:text-2xl font-light leading-relaxed text-zinc-800">
                        {profileData.about}
                    </p>
                    <p className="mt-4 text-zinc-600 font-medium bg-zinc-50 p-4 rounded-lg border border-zinc-100">
                        {profileData.availability}
                    </p>
                </section>

                <hr className="border-zinc-100 mb-8" />

                {/* Experience */}
                <section className="mb-8">
                    <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">
                        Work Experience
                    </h3>
                    <div className="flex flex-col gap-10">
                        {profileData.experience.map((exp: any) => (
                            <div key={exp.id}>
                                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-2">
                                    <h4 className="text-xl font-bold text-zinc-900">{exp.company}</h4>
                                    <span className="text-sm text-zinc-500 font-mono">{exp.period}</span>
                                </div>
                                <div className="text-zinc-800 font-medium mb-2">{exp.role}</div>
                                {exp.description.map((desc: string, idx: number) => (
                                    <p key={idx} className="text-zinc-600 leading-relaxed">- {desc}</p>
                                ))}
                            </div>
                        ))}
                    </div>                        
                </section>

                <hr className="border-zinc-100 mb-8" />

                {/* Skills */}
                <section className="mb-8">
                    <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">
                        Tech Stack
                    </h3>

                    <div className="space-y-6">
                        {Object.entries(profileData.skillGroups).map(([category, skills]: any) => (
                            <div key={category}>
                                <h4 className="text-sm font-semibold text-zinc-900 mb-3">{category}</h4>
                                <div className="flex flex-wrap gap-2">
                                    {skills.map((skill: string, idx: number) => (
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
                <hr className="border-zinc-100 mb-8" />
                {/* Education */}
                <section className="">
                    <h3 className="text-sm uppercase tracking-wider font-bold text-zinc-400 mb-8">
                        Education
                    </h3>

                    {profileData.education.map((edu: any, idx: number) => (
                        <div
                            key={idx}
                            className="flex justify-between items-start pb-4 mb-4"
                        >
                            <div>
                                <div className="font-semibold text-zinc-900">{edu.degree}</div>
                                <div className="text-sm text-zinc-500">{edu.school}</div>
                            </div>
                            <div className="text-sm font-mono text-zinc-400">{edu.year}</div>
                        </div>
                    ))}
                </section>
                <hr className="border-zinc-100 mb-8" />
                {/* Footer */}
                <div className="text-zinc-400 text-sm text-center lg:text-left">
                    © {new Date().getFullYear()} Mayank Luthyagi · All rights reserved.
                </div>
            </div>
        </div>
    );
}
