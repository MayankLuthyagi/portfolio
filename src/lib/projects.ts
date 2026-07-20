export const projectCategories = ["SEO", "SaaS", "Portfolio", "Web Applications"] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export interface PortfolioProject {
    id: number;
    title: string;
    description: string;
    categories: ProjectCategory[];
    image: string;
    status: "Completed" | "work in progress";
    link: string;
}

export const projects: PortfolioProject[] = [
    {
        id: 6,
        title: "Vitta Samadhan",
        description: "Financial services web application.",
        categories: ["Web Applications", "SEO"],
        image: "/project_thumbnails/vittasamadhan.webp",
        status: "Completed",
        link: "https://www.vittasamadhan.com/",
    },
    {
        id: 2,
        title: "Wonderplast SEO",
        description: "SEO for Wonderplast India.",
        categories: ["SEO"],
        image: "/project_thumbnails/wonderplast_seo.webp",
        status: "Completed",
        link: "https://www.wonderplast.in/",
    },
    {
        id: 4,
        title: "NTA Portfolio",
        description: "Portfolio for New Tech Industries.",
        categories: ["Portfolio"],
        image: "/project_thumbnails/nta_portfolio.webp",
        status: "Completed",
        link: "https://www.ntiep.com",
    },
    {
        id: 3,
        title: "Schedular",
        description: "Email scheduling SaaS.",
        categories: ["SaaS"],
        image: "/project_thumbnails/schedular.webp",
        status: "Completed",
        link: "https://schedular.mayankluthyagi.com",
    },
    {
        id: 1,
        title: "Omni",
        description: "Multi AI-powered chatbot platform.",
        categories: ["SaaS"],
        image: "/project_thumbnails/omni.webp",
        status: "Completed",
        link: "https://omni.mayankluthyagi.com",
    },
    {
        id: 5,
        title: "Briefly",
        description: "Briefly is a full-stack news portal application.",
        categories: ["Web Applications"],
        image: "/project_thumbnails/briefli.webp",
        status: "work in progress",
        link: "https://briefly-peach.vercel.app",
    },
];
