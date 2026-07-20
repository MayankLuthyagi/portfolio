"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Calendar, 
  ArrowRight, 
  Tag, 
  Clock 
} from "lucide-react";
import DropBar from "@/src/components/navigation/DropBar";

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
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs?activeOnly=true");
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      if (data.success) setBlogs(data.blogs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const text = content.replace(/<[^>]*>/g, "");
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  };

  const FeaturedCard = ({ blog }: { blog: Blog }) => (
    <div className="col-span-1 lg:col-span-2 group relative overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex flex-col md:flex-row h-full">
        {/* Image Side */}
        <div className="w-full md:w-1/2 relative overflow-hidden h-64 md:h-auto">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 md:hidden" />
          <img
            src={blog.seo.ogImage || "/placeholder-blog.jpg"} 
            alt={blog.title}
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        
        {/* Content Side */}
        <div className="flex flex-col justify-center p-6 md:p-10 w-full md:w-1/2">
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6 line-clamp-2 md:line-clamp-3">
            {blog.seo.description}
          </p>
          
          <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-500 mt-auto">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDate(blog.publishedAt)}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {calculateReadTime(blog.content)} min read
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const StandardCard = ({ blog }: { blog: Blog }) => (
    <article className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors group">
      <Link href={`/blogs/${blog.slug}`} className="relative h-48 overflow-hidden">
        <img
          src={blog.seo.ogImage || "/placeholder-blog.jpg"}
          alt={blog.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
      
      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
          <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
        </h3>
        
        <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-4 line-clamp-2 flex-1">
          {blog.seo.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-auto">
           <span className="text-xs text-zinc-500 font-medium">
             {formatDate(blog.publishedAt)}
           </span>
           <Link href={`/blogs/${blog.slug}`} className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 group/link">
             Read
             <ArrowRight className="w-3 h-3 transition-transform group-hover/link:translate-x-1" />
           </Link>
        </div>
      </div>
    </article>
  );

  const SkeletonCard = () => (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 h-full animate-pulse">
      <div className="h-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg mb-4" />
      <div className="h-6 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded mb-2" />
      <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded mb-2" />
      <div className="h-4 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0f0f10] text-[#1A1B1C] font-sans">
      <div className="fixed top-0 left-0 right-0 w-full z-50">
        <DropBar />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Blog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs[0] && (
               <FeaturedCard blog={blogs[0]} />
            )}
            {blogs.slice(1).map((blog) => (
                <StandardCard key={blog._id} blog={blog} />
              ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
             <Tag className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">No articles found</h3>
            <p className="text-zinc-500">Check back later for new content.</p>
          </div>
        )}
      </main>
    </div>
  );
}