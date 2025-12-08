interface ContactBoxProps {
    onBookCall: () => void;
}

export default function ContactBox({ onBookCall }: ContactBoxProps) {
    return (
        <div className="shrink-0 h-56 md:h-auto bg-[#161617] border border-white/10 rounded-xl overflow-hidden shadow-md flex flex-col md:col-span-1 p-6 justify-between relative group hover:border-white/20 transition-colors z-0">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-[#00c37b]"></span>
                    <span className="text-xs uppercase tracking-widest text-white/40">Get in touch</span>
                </div>
                <h2 className="text-2xl font-light text-white mb-1">Let's build something.</h2>
                <p className="text-xs text-white/50 max-w-[80%]">Have an idea? Let's discuss your next digital product.</p>
            </div>

            <div className="flex flex-col gap-3 z-10">
                <a href="mailto:contact@example.com" className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 text-sm px-4 py-2 rounded flex items-center gap-3 transition-colors">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>info@mayankluthyagi.com</span>
                </a>
                <div className="flex gap-2">
                    <button
                        onClick={onBookCall}
                        className="flex-1 bg-white text-black text-xs font-semibold py-2 rounded hover:bg-gray-200 transition-colors"
                    >
                        Book a Call
                    </button>
                    <button className="px-3 bg-white/5 border border-white/10 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                    </button>
                    <button className="px-3 bg-white/5 border border-white/10 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
