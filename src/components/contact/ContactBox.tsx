import Link from "next/link";

interface ContactBoxProps {
    onBookCall: () => void;
}

export default function ContactBox({ onBookCall }: ContactBoxProps) {
    return (
        <div className="bg-[#161617] border border-white/10 rounded-xl shadow-md 
            flex flex-col p-5 sm:p-4 gap-6
            w-full max-w-full
            hover:border-white/20 transition-colors">

            {/* Header */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-[#00c37b]"></span>
                    <span className="text-xs uppercase tracking-widest text-white/40">
                        Get in touch
                    </span>
                </div>

                <h2 className="text-xl sm:text-xl font-light text-white mb-1 leading-tight">
                    Web Development & Digital Solutions
                </h2>

                <p className="text-xs sm:text-xs text-white/50 max-w-[90%]">
                    I build fast, scalable, and SEO-optimized web applications using modern technologies.
                </p>
            </div>

            {/* Contact Buttons */}
            <div className="flex flex-col gap-3">

                {/* Email */}
                <a
                    href="mailto:info@mayankluthyagi.com"
                    className="bg-white/5 hover:bg-white/10 border border-white/10 
                        text-white/80 text-sm px-4 py-2 rounded flex items-center gap-3 transition-colors"
                >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                        <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    info@mayankluthyagi.com
                </a>

                {/* WhatsApp */}
                <a
                    href="https://wa.me/919205460236"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white/5 hover:bg-white/10 border border-white/10 
                        text-white/80 text-sm px-4 py-2 rounded flex items-center gap-3 transition-colors"
                >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.52 3.48A11.91 11.91 0 0 0 12.07 0C5.48.03.05 5.5.08 12.1a11.9 11.9 0 0 0 1.6 6L0 24l6.1-1.6a11.93 11.93 0 0 0 5.97 1.52h.01c6.59 0 12.02-5.47 12.05-12.07a11.93 11.93 0 0 0-3.61-8.37ZM12.07 21.9a9.83 9.83 0 0 1-5-1.37l-.36-.21-3.62.95.97-3.53-.24-.36a9.85 9.85 0 1 1 8.24 4.52Zm5.7-7.23c-.31-.15-1.82-.9-2.1-1s-.49-.15-.7.15-.81 1-1 1.2-.37.23-.69.08a8.06 8.06 0 0 1-2.36-1.45 8.85 8.85 0 0 1-1.64-2c-.17-.3 0-.46.13-.61.13-.13.3-.34.45-.51.15-.17.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.7-1.69-.97-2.32-.26-.63-.53-.54-.7-.55-.18-.01-.38-.01-.59-.01s-.53.08-.8.38a3.36 3.36 0 0 0-1 2.52 5.86 5.86 0 0 0 1.22 3.03 13.47 13.47 0 0 0 5.14 4.54 17.3 17.3 0 0 0 1.72.64 4.15 4.15 0 0 0 1.9.12 3.11 3.11 0 0 0 2.04-1.44 2.51 2.51 0 0 0 .18-1.44c-.08-.15-.28-.23-.59-.38Z" />
                    </svg>
                    WhatsApp: +91 9205460236
                </a>

                {/* CTA Buttons */}
                <div className="flex flex-wrap gap-2">

                    {/* Book a Call */}
                    <button
                        onClick={onBookCall}
                        className="flex-1 bg-white text-black text-xs sm:text-sm font-semibold 
                            py-2 rounded hover:bg-gray-200 transition-colors cursor-pointer"
                    >
                        Book a Call
                    </button>

                    {/* LinkedIn */}
                    <Link
                        href="https://www.linkedin.com/in/mayankluthyagi"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 bg-white/5 border border-white/10 rounded 
                            hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                            <rect x="2" y="9" width="4" height="12"></rect>
                            <circle cx="4" cy="4" r="2"></circle>
                        </svg>
                    </Link>

                    {/* GitHub */}
                    <Link
                        href="https://github.com/mayankluthyagi"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 bg-white/5 border border-white/10 rounded 
                            hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
}
