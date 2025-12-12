import Link from "next/link";

interface Project {
    id: number;
    img: string;
    title: string;
}

interface ProjectsBoxProps {
    projects: Project[];
}

export default function ProjectsBox({ projects }: ProjectsBoxProps) {
    return (
        <Link
            href="/projects"
            className="shrink-0 h-60 lg:h-auto bg-[#161617] border border-white/10 rounded-xl overflow-hidden shadow-md relative group flex items-center w-full lg:col-span-2 cursor-pointer hover:border-white/20 transition-colors z-0 lg:mt-0"
        >
            {/* Overlay text on hover to indicate action */}
            <div className="absolute inset-0 z-30 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                <span className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-xs font-medium text-white tracking-widest uppercase">View All Projects</span>
            </div>

            <div className="absolute left-0 top-0 w-16 lg:w-32 h-full bg-gradient-to-r from-[#161617] to-transparent z-20 pointer-events-none"></div>
            <div className="absolute right-0 top-0 w-16 lg:w-32 h-full bg-gradient-to-l from-[#161617] to-transparent z-20 pointer-events-none"></div>

            <div className="flex gap-4 animate-ticker group-hover:[animation-play-state:paused] w-max h-full items-center pl-4">
                {[...projects, ...projects, ...projects].map((item, index) => (
                    <div key={index} className="relative h-full aspect-video bg-black/40 border-r border-white/5 overflow-hidden group/item min-w-[200px] lg:min-w-[auto]">
                        <img src={item.img} alt={item.title} className="w-full h-full object-cover opacity-60 group-hover/item:opacity-100 transition-opacity duration-300"
                            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('bg-white/5'); }}
                        />
                        <div className="absolute bottom-0 left-0 w-full p-3 lg:p-4 bg-gradient-to-t from-black/90 to-transparent">
                            <p className="text-sm lg:text-lg font-medium text-white/90">{item.title}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Link>
    );
}
