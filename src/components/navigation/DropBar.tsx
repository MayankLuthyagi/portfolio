"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function DropBar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const toggleMenu = () => setIsOpen(!isOpen);

    const navLinks = [
        { href: "/me", label: "Profile" },
        { href: "/", label: "Dashboard" },
        { href: "/projects", label: "Projects" },
    ];

    return (
        <div className="w-full relative z-[100] bg-[#0f0f10] ">
            {/* Navbar */}
            <div className="w-full mx-auto flex justify-between items-center px-4 sm:px-6 py-4 border-white/10 shadow-sm">
                {/* Logo */}
                <Link href="/" className="font-bold text-white text-lg tracking-wide">
                    Mayank.
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-1 border border-white/10 rounded-full p-1 bg-[#161617]">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`text-sm transition-all duration-200 px-5 py-2 rounded-full font-medium ${isActive
                                    ? "bg-white text-black shadow-md"
                                    : "text-white/70 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Mobile Hamburger */}
                <button
                    onClick={toggleMenu}
                    className="lg:hidden flex flex-col gap-1.5 p-2 rounded-md hover:bg-white/5 transition-colors"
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

            {/* Mobile Dropdown */}
            <div
                className={`lg:hidden fixed left-0 right-0 top-[72px] bg-[#0f0f10] border-b border-white/10 shadow-2xl transition-all duration-300 ease-in-out z-[99] ${isOpen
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