"use client";

import { useState, useEffect } from "react";
import { Share2, Check, Clock } from "lucide-react";

interface BlogPostClientProps {
    content: string;
    title: string;
}

export function BlogPostClient({ content, title }: BlogPostClientProps) {
    const [readingProgress, setReadingProgress] = useState(0);

    useEffect(() => {
        const updateScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (window.scrollY / totalHeight) * 100;
            setReadingProgress(progress);
        };
        window.addEventListener("scroll", updateScroll);
        return () => window.removeEventListener("scroll", updateScroll);
    }, []);

    return (
        <>
            {/* Reading Progress Bar */}
            <div
                className="fixed top-0 left-0 h-1 bg-gray-500 z-[60] transition-all duration-150"
                style={{ width: `${readingProgress}%` }}
            />

            {/* Content - PERMANENTLY DARK MODE (White Text) */}
            <div
                className="prose prose-lg prose-invert max-w-none
        
        /* Base Text Colors */
        text-white
        prose-headings:text-white
        prose-p:text-zinc-100
        prose-strong:text-white
        prose-li:text-zinc-100
        prose-ul:text-zinc-100
        prose-ol:text-zinc-100
        
        /* Links */
        prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
        
        /* Code Blocks */
        prose-code:text-pink-400 prose-code:bg-pink-900/10 prose-code:px-1 prose-code:rounded
        prose-pre:bg-[#1e1e1e] prose-pre:text-zinc-100 prose-pre:rounded-xl prose-pre:border prose-pre:border-zinc-800
        
        /* Images */
        prose-img:rounded-xl"

                dangerouslySetInnerHTML={{ __html: content }}
            />
        </>
    );
}
interface ShareButtonProps {
    title?: string;
    text?: string;
}
export function ShareButton({ title, text }: ShareButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const url = window.location.href;
        
        const shareData = {
            title: title || document.title,
            text: text || "Check out this article!",
            url: url,
        };

        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
                return;
            } catch (err) {
                console.log("Share cancelled or failed:", err);
                return; 
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy", err);
        }
    };

    return (
        <button
            onClick={handleShare}
            className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-blue-400 transition-colors border border-zinc-700 rounded-xl px-2 py-1 cursor-pointer"
            title="Share this post"
        >
            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            {copied ? "Link Copied" : "Share"}
        </button>
    );
}