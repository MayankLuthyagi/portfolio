"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function DropBarSplit() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const toggleMenu = () => setIsOpen(!isOpen);

    const navLinks = [
        { href: "/myprofile", label: "Profile" },
        { href: "/", label: "Dashboard" },
        { href: "/projects", label: "Projects" },
    ];

    return (
        <div className="w-full relative z-[100]">
            {/* Desktop Split Navbar (lg+) */}
            <div className="hidden lg:flex">
                {/* LEFT HALF - Black Background, White Text */}
                <div className="w-1/2 bg-[#0f0f10] flex items-center border-b border-white/10">
                    <div className="max-w-7xl w-full mx-auto flex items-center px-4 sm:px-6 py-4">
                        {/* Logo */}
                        <Link href="/" className="font-bold text-white text-lg tracking-wide">
                            Mayank.
                        </Link>
                    </div>
                </div>

                {/* RIGHT HALF - White Background, Black Text */}
                <div className="w-1/2 bg-white flex items-center border-b border-zinc-200">
                    <div className="max-w-7xl w-full mx-auto flex items-center justify-end px-4 sm:px-6 py-4">
                        {/* Desktop Navigation */}
                        <div className="flex items-center gap-1 border border-zinc-200 rounded-full p-1 bg-zinc-50">
                            {navLinks.map((link) => {
                                const isActive = pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`text-sm transition-all duration-200 px-5 py-2 rounded-full font-medium ${isActive
                                            ? "bg-black text-white shadow-md"
                                            : "text-zinc-700 hover:text-black hover:bg-zinc-100"
                                            }`}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile/Tablet Navbar (< lg) - Single color */}
            <div className="lg:hidden w-full bg-[#0f0f10] border-b border-white/10">
                <div className="max-w-7xl mx-auto flex justify-between items-center px-4 sm:px-6 py-4">
                    {/* Logo */}
                    <Link href="/" className="font-bold text-white text-lg tracking-wide">
                        Mayank.
                    </Link>

                    {/* Mobile Hamburger */}
                    <button
                        onClick={toggleMenu}
                        className="flex flex-col gap-1.5 p-2 rounded-md hover:bg-white/5 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <span
                            className={`w-6 h-0.5 bg-white transition-transform duration-300 ${isOpen ? "rotate-45 translate-y-2" : ""
                                }`}
                        ></span>
                        <span
                            className={`w-6 h-0.5 bg-white transition-opacity duration-300 ${isOpen ? "opacity-0" : ""
                                }`}
                        ></span>
                        <span
                            className={`w-6 h-0.5 bg-white transition-transform duration-300 ${isOpen ? "-rotate-45 -translate-y-2" : ""
                                }`}
                        ></span>
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown */}
            <div
                className={`lg:hidden fixed left-0 right-0 top-[72px] bg-[#0f0f10] border-b border-white/10 shadow-2xl z-[99] transition-all duration-300 ease-in-out ${isOpen
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-4 opacity-0 pointer-events-none"
                    }`}
            >
                <div className="flex flex-col p-4 space-y-2">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className={`px-4 py-3 transition-colors rounded-lg text-base font-medium ${isActive
                                    ? "bg-white text-black"
                                    : "text-white/80 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
