"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavbarProps {
    onLoginClick?: () => void;
}

export default function Navbar({ onLoginClick }: NavbarProps) {
    const pathname = usePathname();

    const navLinks = [
        { href: "/", label: "Dashboard" },
        { href: "/project", label: "Project" },
        { href: "/myprofile", label: "Profile" },
    ];

    return (
        <nav className="w-full px-4 py-8 bg-black">
            <div className="max-w-7xl mx-auto flex items-center justify-between">

                {/* Left side: Logo + Title */}
                <div className="flex items-center gap-3">
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        Multi-Bot
                    </h1>
                </div>

                {/* Center: Navigation Links */}
                <div className="flex items-center gap-2">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-4 py-2 rounded-full transition font-semibold cursor-pointer ${isActive
                                        ? "bg-white text-black"
                                        : "bg-transparent text-gray-100 hover:bg-gray-800"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Right side: Login Button */}
                <button
                    onClick={onLoginClick}
                    className="px-4 py-2 bg-white text-gray-900 rounded-full transition font-semibold cursor-pointer"
                >
                    Login
                </button>
            </div>
        </nav>
    );
}
