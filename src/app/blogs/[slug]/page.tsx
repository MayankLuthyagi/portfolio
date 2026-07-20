import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, ChevronLeft, ArrowUpRight } from "lucide-react";
import DropBar from "@/src/components/navigation/DropBar";
import { BlogPostClient, ShareButton } from "@/src/components/blog/BlogPostClient";

interface Blog {
    _id: string;
    title: string;
    slug: string;
    content: string;
    seo: {
        title: string;
        description: string;
        keywords: string[];
        canonicalUrl: string;
        ogImage: string;
    };
    active: boolean;
    publishedAt: string;
    createdAt: string;
    updatedAt: string;
}

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const calculateReadTime = (content: string) => {
    const text = content.replace(/<[^>]*>/g, "");
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / 200);
};

async function getBlog(slug: string): Promise<Blog | null> {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    try {
        const response = await fetch(`${baseUrl}/api/blogs?slug=${slug}`, {
            cache: 'no-store',
        });
        if (!response.ok) return null;
        const data = await response.json();
        return (data.success && data.blog?.active) ? data.blog : null;
    } catch (error) {
        console.error("Error fetching blog:", error);
        return null;
    }
}

async function getOtherBlogs(currentSlug: string): Promise<Blog[]> {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    try {
        const response = await fetch(`${baseUrl}/api/blogs?activeOnly=true`, { next: { revalidate: 3600 } }); // Cache recommended list for 1 hour
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.blogs) {
                return data.blogs.filter((b: Blog) => b.slug !== currentSlug).slice(0, 4);
            }
        }
        return [];
    } catch (error) {
        return [];
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) return { title: "Blog Not Found" };

    return {
        title: blog.seo.title,
        description: blog.seo.description,
        keywords: blog.seo.keywords,
        alternates: {
            canonical: blog.seo.canonicalUrl,
        },
        openGraph: {
            title: blog.seo.title,
            description: blog.seo.description,
            type: "article",
            publishedTime: blog.publishedAt,
            images: [{ url: blog.seo.ogImage, width: 1200, height: 630 }],
        },
    };
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) notFound();

    const otherBlogs = await getOtherBlogs(slug);
    const readTime = calculateReadTime(blog.content);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": blog.title,
        "image": [blog.seo.ogImage],
        "datePublished": blog.publishedAt,
        "dateModified": blog.updatedAt,
        "author": [{
            "@type": "Person",
            "name": "Mayank",
            "url": "https://mayankluthyagi.com"
        }]
    };

    return (
        <div className="min-h-screen bg-[#0f0f10] font-sans text-zinc-100 selection:bg-blue-500/30">
            {/* SEO Structure Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />


            <div className="fixed top-0 left-0 right-0 w-full z-50">
                <DropBar />
            </div>

            <main className="pt-28 pb-16">
                {/* Hero Section */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">

                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6 max-w-6xl">
                        {blog.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-400 border-b border-zinc-800 pb-8">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            {formatDate(blog.publishedAt)}
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            {readTime} min read
                        </div>
                        <div className="ml-auto">
                            <ShareButton />
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                        {/* Main Article */}
                        <article className="lg:col-span-8">
                            {blog.seo?.ogImage && (
                                <div className="relative aspect-video rounded-2xl overflow-hidden mb-12 shadow-2xl bg-zinc-900 border border-zinc-800">
                                    <Image
                                        src={blog.seo.ogImage}
                                        alt={blog.title}
                                        fill
                                        className="object-cover"
                                        priority
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
                                    />
                                </div>
                            )}

                            {/* Content Body */}
                            <div className="prose prose-invert prose-lg max-w-none 
                                prose-headings:font-bold prose-headings:tracking-tight
                                prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
                                prose-img:rounded-xl prose-pre:bg-zinc-900/50 prose-pre:border prose-pre:border-zinc-800
                            ">
                                <BlogPostClient content={blog.content} title={blog.title} />
                            </div>
                        </article>

                        {/* Sticky Sidebar */}
                        <aside className="hidden lg:block lg:col-span-4 pl-8">
                            <div className="sticky top-32 space-y-10">

                                {/* Related Posts */}
                                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/20 p-6 backdrop-blur-sm">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 mb-4">
                                        More to Read
                                    </h3>
                                    <div className="space-y-6">
                                        {otherBlogs.map((other) => (
                                            <Link
                                                key={other._id}
                                                href={`/blogs/${other.slug}`}
                                                className="group flex gap-4 items-start"
                                            >
                                                {other.seo?.ogImage && (
                                                    <div className="relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-zinc-800">
                                                        <Image
                                                            src={other.seo.ogImage}
                                                            fill
                                                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                                                            sizes="80px"
                                                            alt=""
                                                        />
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="text-sm font-medium text-zinc-200 group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-1">
                                                        {other.title}
                                                    </h4>
                                                    <span className="text-xs text-zinc-500">
                                                        {formatDate(other.publishedAt)}
                                                    </span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                    <Link
                                        href="/blogs"
                                        className="inline-flex items-center text-xs font-medium text-zinc-400 hover:text-white mt-6 pt-4 border-t border-zinc-800 w-full transition-colors"
                                    >
                                        View all articles <ArrowUpRight className="w-3 h-3 ml-1" />
                                    </Link>
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* Mobile Recommendations */}
                    {otherBlogs.length > 0 && (
                        <div className="lg:hidden mt-20 pt-10 border-t border-zinc-800">
                            <h3 className="text-xl font-bold text-white mb-6">Up Next</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {otherBlogs.map((other) => (
                                    <Link key={other._id} href={`/blogs/${other.slug}`} className="block group">
                                        <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-zinc-800">
                                            {other.seo?.ogImage && (
                                                <Image
                                                    src={other.seo.ogImage}
                                                    fill
                                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                    alt={other.title}
                                                    sizes="(max-width: 640px) 100vw, 50vw"
                                                />
                                            )}
                                        </div>
                                        <h4 className="font-semibold text-zinc-100 group-hover:text-blue-400 transition-colors">
                                            {other.title}
                                        </h4>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}