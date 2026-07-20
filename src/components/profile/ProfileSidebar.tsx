"use client";
import Image from "next/image";

type Props = {
    profileData: any;
    onBook: () => void;
};

export default function ProfileSidebar({ profileData, onBook }: Props) {
    // Reusable class for the social icon buttons for consistency
    const iconButtonClass = "relative group flex items-center justify-center w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-500 hover:bg-zinc-800 transition-all duration-300";
    // Reusable tooltip class
    const tooltipClass = "absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-medium tracking-wider px-2 py-1 rounded bg-zinc-800 text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap";

    return (
        <div className="w-full lg:w-1/2 bg-[#0f0f10] text-white px-6 py-10 lg:p-16 flex flex-col justify-center lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] z-10 mt-10">
            <div className="max-w-md mx-auto lg:mx-0 text-center lg:text-left">
                <div className="w-20 h-20 lg:w-20 lg:h-20 mx-auto lg:mx-0 rounded-full overflow-hidden mb-4 lg:mb-2 relative">
                    <Image
                        src="/assets/mayank.webp"
                        alt={profileData.name}
                        fill
                        sizes="(max-width: 768px) 96px, 112px"
                        className="object-cover"
                        priority
                        placeholder="blur"
                        blurDataURL="/assets/mayank-blur.webp"
                    />
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-3">
                    {profileData.name}
                </h1>

                <h2 className="text-xl sm:text-2xl text-zinc-400 font-medium mb-8 tracking-tight">
                    {profileData.role}
                </h2>

                {/* Social Links - Redesigned as icon buttons */}
                <div className="flex items-center gap-4 mb-8 justify-center lg:justify-start">
                    {/* Codolio */}
                    <a
                        href="https://codolio.com/profile/MayankSingh"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={iconButtonClass}
                    >
                        <div className="relative w-[18px] h-[18px] opacity-70 group-hover:opacity-100 transition-opacity">
                            <Image
                                src="/logo/codolio.webp"
                                alt="Codolio"
                                fill
                                className="object-contain contrast-0 brightness-150 " // Forces grayscale/white look on the image if it has color
                            />
                        </div>
                        <span className={tooltipClass}>Codolio</span>
                    </a>

                    {/* GitHub */}
                    <a
                        href="https://github.com/mayankluthyagi"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={iconButtonClass}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577 0-.285-.011-1.04-.017-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.089-.745.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                        <span className={tooltipClass}>GitHub</span>
                    </a>

                    {/* LinkedIn */}
                    <a
                        href="https://linkedin.com/in/mayankluthyagi"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={iconButtonClass}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.784 1.764-1.75 1.764zm13.5 11.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-10h3v1.622c1.396-2.586 7-2.777 7 2.476v5.902z"/>
                        </svg>
                        <span className={tooltipClass}>LinkedIn</span>
                    </a>

                    {/* Resume */}
                    <a
                        href="https://drive.google.com/drive/folders/1iPKquyXYmwCSOo28gfG36EDJZJQiKRu2"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={iconButtonClass}
                    >
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-current">
                            <path d="M7.71 3L1.15 14.3a1.5 1.5 0 0 0 0 1.4L4.3 21h6.56L17.43 9.7 13.29 3H7.71z" fill="currentColor" opacity="0.9" />
                            <path d="M17.43 9.7L10.86 21h7.99a1.5 1.5 0 0 0 1.3-.75l3.7-6.35-6.42-4.2z" fill="currentColor" opacity="0.7" />
                            <path d="M7.71 3L13.29 3l6.56 11.3H13.29L6.73 3z" fill="currentColor" opacity="0.5" />
                        </svg>
                        <span className={tooltipClass}>Resume</span>
                    </a>
                </div>

                {/* One Liner - Added italic and refined border */}
                <div className="relative pl-5 lg:border-l-2 border-zinc-700/50 mb-8 italic">
                    <p className="text-zinc-300 text-lg sm:text-xl leading-relaxed font-light">
                        &ldquo;{profileData.oneLiner}&rdquo;
                    </p>
                </div>

                 {/* Status - Changed green to white/grayscale */}
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-300 mb-8">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-zinc-100"></span>
                    </span>
                    {profileData.status}
                </div>

                {/* Contact Info */}
                <div className="flex flex-col gap-4 text-zinc-400 text-sm sm:text-base w-full">
                    {/* Email */}
                    <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer justify-center lg:justify-start">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="white"
                        >
                            <path d="M12 13.5l-11.5-7v14h23v-14l-11.5 7zm0-2.5l11.5-7h-23l11.5 7z" />
                        </svg>
                        {profileData.email}
                    </div>
                    <div className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer justify-center lg:justify-start"> 
                        {/* WhatsApp */}
                        <a
                            href="https://wa.me/919205460236"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 hover:text-white transition-colors"
                        >
                            <svg 
                                width="20" 
                                height="20" 
                                viewBox="0 0 32 32" 
                                fill="white"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                            <path d="M16 .667C7.64.667.667 7.64.667 16c0 2.8.747 5.527 2.16 7.92L0 32l8.28-2.773A15.23 15.23 0 0 0 16 31.333C24.36 31.333 31.333 24.36 31.333 16S24.36.667 16 .667Zm0 27.2c-2.5 0-4.94-.667-7.093-1.947l-.493-.293-4.88 1.64 1.64-4.76-.32-.52A12.42 12.42 0 1 1 28.42 16c0 6.88-5.54 11.867-12.42 11.867Zm6.267-9.627c-.347-.173-2.027-1.013-2.34-1.133s-.547-.173-.773.173c-.227.347-.887 1.133-1.093 1.347-.2.213-.4.24-.747.067a10.55 10.55 0 0 1-3-1.973 11 11 0 0 1-2.067-2.533c-.227-.387-.027-.6.173-.8.18-.187.4-.48.587-.72.193-.24.26-.413.387-.687.133-.28.067-.507-.04-.72-.113-.213-1-2.4-1.373-3.28-.36-.88-.733-.747-.987-.76-.24-.013-.52-.013-.8-.013-.28 0-.747.107-1.133.533-.387.427-1.48 1.453-1.48 3.547 0 2.093 1.52 4.12 1.733 4.413.227.293 3 4.76 7.413 6.48 1.027.427 1.827.68 2.453.88 1.027.333 1.96.287 2.693.173.827-.133 2.027-.827 2.313-1.627.293-.8.293-1.493.2-1.627-.093-.133-.333-.213-.68-.387Z"/>
                            </svg>
                            <span>+91 9205460236</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
