"use client";

import { useState } from "react";

export default function DropBar() {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return (
        // We remove 'relative' from here so the fixed child aligns to the viewport, not this div
        <div> 
            <div className="flex justify-between items-center rounded-lg mx-6 my-4 shadow-2xl">
                <h1 className="font-bold">Mayank.</h1>
                    {/* Desktop Navigation */}
                <div className="flex justify-between items-center rounded-full px-4 py-1 shadow-2xl hidden lg:flex gap-16 border">
                    <a href="/myprofile" className="text-xs text-white hover:text-gray-300 transition-colors">
                        Profile
                    </a>                
                    <a href="/" className="text-xs text-white hover:text-gray-300 transition-colors">
                        Dashboard
                    </a>
                    <a href="/myprojects" className="text-xs text-white hover:text-gray-300 transition-colors">
                        Projects
                    </a>
                </div>
                <div></div>
                <div className="lg:hidden flex justify-between items-center border rounded-lg py-1 px-2 bg-[#161617] border-white/10 shadow-2xl">
                    {/* Hamburger Icon */}
                    <button
                        onClick={toggleMenu}
                        className="lg:hidden flex flex-col gap-1.5 p-2 hover:bg-white/5 rounded-md transition-colors"
                        aria-label="Toggle menu"
                    >
                        <span className={`w-6 h-0.5 bg-white transition-transform duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                        <span className={`w-6 h-0.5 bg-white transition-opacity duration-300 ${isOpen ? 'opacity-0' : ''}`}></span>
                        <span className={`w-6 h-0.5 bg-white transition-transform duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                    </button>

                    {/* Full Width Dropdown Menu */}
                    <div
                        className={`
                            lg:hidden 
                            fixed left-4 right-4 top-[60px] 
                            bg-[#161617] border-b border-white/10 shadow-2xl 
                            transition-all duration-300 ease-in-out z-50 rounded-b-xl
                            ${isOpen ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0 pointer-events-none'}
                        `}
                        // 'fixed' breaks it out of the parent container
                        // 'left-0 right-0' forces it to be full width
                        // 'top-[60px]' puts it directly under your navbar (Adjust 60px to match your actual navbar height)
                    >
                        <div className="flex flex-col p-4 items-center text-center h-full">
                            <a
                                href="/profile"
                                className="px-4 py-3 text-white hover:bg-white/5 transition-colors border-b border-white/5 w-full "
                            >
                                Profile
                            </a>
                            <a href="/" className="px-4 py-3 text-white hover:bg-white/5 hover:text-gray-300 transition-colors border-white/5 w-full">
                                Dashboard
                            </a>
                            <a
                                href="/projects"
                                className="px-4 py-3 text-white hover:bg-white/5 transition-colors border-t border-white/5 w-full"
                            >
                                Projects
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}