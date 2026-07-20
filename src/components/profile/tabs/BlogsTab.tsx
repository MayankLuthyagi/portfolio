"use client";
import { useState } from "react";
import { Plus, Edit2, Trash2, Save, X, Eye, EyeOff } from "lucide-react";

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
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

interface BlogsTabProps {
    blogs: Blog[];
    onRefresh: () => void;
}

export default function BlogsTab({ blogs, onRefresh }: BlogsTabProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        slug: "",
        content: "",
        seoTitle: "",
        seoDescription: "",
        seoKeywords: "",
        seoCanonicalUrl: "",
        seoOgImage: "",
        active: false,
    });

    const resetForm = () => {
        setFormData({
            title: "",
            slug: "",
            content: "",
            seoTitle: "",
            seoDescription: "",
            seoKeywords: "",
            seoCanonicalUrl: "",
            seoOgImage: "",
            active: false,
        });
        setIsAdding(false);
        setEditingBlog(null);
    };

    const handleEdit = (blog: Blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title,
            slug: blog.slug,
            content: blog.content,
            seoTitle: blog.seo?.title || "",
            seoDescription: blog.seo?.description || "",
            seoKeywords: blog.seo?.keywords?.join(", ") || "",
            seoCanonicalUrl: blog.seo?.canonicalUrl || "",
            seoOgImage: blog.seo?.ogImage || "",
            active: blog.active,
        });
        setIsAdding(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title || !formData.slug || !formData.content) {
            alert("Title, slug, and content are required");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                title: formData.title,
                slug: formData.slug,
                content: formData.content,
                seo: {
                    title: formData.seoTitle,
                    description: formData.seoDescription,
                    keywords: formData.seoKeywords.split(",").map((k) => k.trim()).filter(Boolean),
                    canonicalUrl: formData.seoCanonicalUrl,
                    ogImage: formData.seoOgImage,
                },
                active: formData.active,
            };

            if (editingBlog) {
                const response = await fetch("/api/blogs", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: editingBlog._id, ...payload }),
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Failed to update blog");
                }
            } else {
                const response = await fetch("/api/blogs", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Failed to create blog");
                }
            }

            alert(editingBlog ? "Blog updated successfully!" : "Blog created successfully!");
            resetForm();
            onRefresh();
        } catch (error: any) {
            console.error("Error saving blog:", error);
            alert(error.message || "Failed to save blog");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (blogId: string) => {
        if (!confirm("Are you sure you want to delete this blog?")) return;

        try {
            const response = await fetch(`/api/blogs?id=${blogId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "Failed to delete blog");
            }

            alert("Blog deleted successfully!");
            onRefresh();
        } catch (error: any) {
            console.error("Error deleting blog:", error);
            alert(error.message || "Failed to delete blog");
        }
    };

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please upload an image file");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image size should be less than 5MB");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", "blogs");

            const response = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "Failed to upload image");
            }

            const data = await response.json();
            if (data.success && data.url) {
                setFormData((prev) => ({ ...prev, seoOgImage: data.url }));
                alert("Image uploaded successfully!");
            } else {
                throw new Error("Failed to get image URL");
            }
        } catch (error: any) {
            console.error("Error uploading image:", error);
            alert(error.message || "Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Blog Management</h2>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                    >
                        {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {isAdding ? "Cancel" : "Add Blog"}
                    </button>
                </div>

                {isAdding && (
                    <form onSubmit={handleSave} className="space-y-4 border-t border-gray-200 dark:border-zinc-700 pt-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Title *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => {
                                    setFormData({ ...formData, title: e.target.value });
                                    if (!editingBlog) {
                                        setFormData((prev) => ({ ...prev, slug: generateSlug(e.target.value) }));
                                    }
                                }}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                placeholder="Enter blog title"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Slug * (URL-friendly identifier)
                            </label>
                            <input
                                type="text"
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                placeholder="blog-post-slug"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Content * (HTML/Markdown)
                            </label>
                            <textarea
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                rows={10}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100 font-mono text-sm"
                                placeholder="Enter blog content (HTML or Markdown)"
                            />
                        </div>

                        <div className="border-t border-gray-200 dark:border-zinc-700 pt-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                                SEO Settings (Optional)
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        SEO Title
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.seoTitle}
                                        onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                        placeholder="SEO title (defaults to blog title)"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        SEO Description
                                    </label>
                                    <textarea
                                        value={formData.seoDescription}
                                        onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                        placeholder="SEO meta description"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Keywords (comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.seoKeywords}
                                        onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                        placeholder="keyword1, keyword2, keyword3"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Canonical URL
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.seoCanonicalUrl}
                                        onChange={(e) => setFormData({ ...formData, seoCanonicalUrl: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100"
                                        placeholder="https://example.com/blogs/post"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        OG Image (Featured Image)
                                    </label>
                                    <div className="space-y-3">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            disabled={uploading}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-700 text-gray-900 dark:text-gray-100 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-300"
                                        />
                                        {uploading && (
                                            <p className="text-sm text-blue-600 dark:text-blue-400">Uploading image...</p>
                                        )}
                                        {formData.seoOgImage && (
                                            <div className="relative">
                                                <img
                                                    src={formData.seoOgImage}
                                                    alt="OG Image Preview"
                                                    className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300 dark:border-zinc-600"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, seoOgImage: "" })}
                                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                                                    title="Remove image"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                                    {formData.seoOgImage}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="active"
                                checked={formData.active}
                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Active (Publish this blog)
                            </label>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? "Saving..." : editingBlog ? "Update Blog" : "Create Blog"}
                            </button>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className="space-y-4">
                {blogs.length === 0 ? (
                    <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                            No blogs yet. Create your first blog post above!
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {blogs.map((blog) => (
                            <div
                                key={blog._id}
                                className="bg-white dark:bg-zinc-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                                {blog.title}
                                            </h3>
                                            {blog.active ? (
                                                <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 text-xs font-medium rounded-full">
                                                    <Eye className="w-3 h-3" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-xs font-medium rounded-full">
                                                    <EyeOff className="w-3 h-3" />
                                                    Draft
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            Slug: <code className="bg-gray-100 dark:bg-zinc-700 px-2 py-1 rounded">{blog.slug}</code>
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {blog.seo?.description || "No description"}
                                        </p>
                                        <div className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                                            {blog.publishedAt && (
                                                <span>Published: {new Date(blog.publishedAt).toLocaleDateString()}</span>
                                            )}
                                            {blog.publishedAt && " • "}
                                            <span>Updated: {new Date(blog.updatedAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleEdit(blog)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                            title="Edit blog"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(blog._id)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Delete blog"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
