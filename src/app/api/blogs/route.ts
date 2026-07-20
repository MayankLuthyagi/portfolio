import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db";
import { IBlog, BLOG_COLLECTION } from "@/src/lib/models/Blog";
import { ObjectId } from "mongodb";
import { requireAdminSession, unauthorizedResponse } from "@/src/lib/apiSecurity";

// GET - Fetch all blogs or a specific blog
export async function GET(req: NextRequest) {
    try {
        const session = await requireAdminSession();
        const { db } = await connectToDatabase();
        const blogsCollection = db.collection<IBlog>(BLOG_COLLECTION);

        const { searchParams } = new URL(req.url);
        const slug = searchParams.get("slug");
        const activeOnly = searchParams.get("activeOnly") === "true";

        if (slug) {
            // Fetch single blog by slug
            const blog = await blogsCollection.findOne(session ? { slug } : { slug, active: true });
            if (!blog) {
                return NextResponse.json({ success: false, error: "Blog not found" }, { status: 404 });
            }
            return NextResponse.json({ success: true, blog });
        }

        // Fetch all blogs
        const query = session && !activeOnly ? {} : { active: true };
        const blogs = await blogsCollection
            .find(query)
            .sort({ publishedAt: -1, createdAt: -1 })
            .toArray();

        return NextResponse.json({ success: true, blogs });
    } catch (error: any) {
        console.error("Error fetching blogs:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST - Create a new blog
export async function POST(req: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { db } = await connectToDatabase();
        const blogsCollection = db.collection<IBlog>(BLOG_COLLECTION);

        const body = await req.json();
        const { title, slug, content, seo, active, publishedAt } = body;

        // Validate required fields
        if (!title || !slug || !content) {
            return NextResponse.json(
                { success: false, error: "Title, slug, and content are required" },
                { status: 400 }
            );
        }

        // Check if slug already exists
        const existingBlog = await blogsCollection.findOne({ slug });
        if (existingBlog) {
            return NextResponse.json(
                { success: false, error: "A blog with this slug already exists" },
                { status: 409 }
            );
        }

        // Create new blog
        const now = new Date();
        const newBlog: Omit<IBlog, "_id"> = {
            title,
            slug: slug.toLowerCase().trim(),
            content,
            seo: seo || {
                title: "",
                description: "",
                keywords: [],
                canonicalUrl: "",
                ogImage: "",
            },
            active: active || false,
            publishedAt: publishedAt || (active ? now : null),
            createdAt: now,
            updatedAt: now,
        };

        const result = await blogsCollection.insertOne(newBlog as any);
        const blog = await blogsCollection.findOne({ _id: result.insertedId });

        return NextResponse.json({ success: true, blog }, { status: 201 });
    } catch (error: any) {
        console.error("Error creating blog:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// PATCH - Update an existing blog
export async function PATCH(req: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { db } = await connectToDatabase();
        const blogsCollection = db.collection<IBlog>(BLOG_COLLECTION);

        const body = await req.json();
        const { id, title, slug, content, seo, active, publishedAt } = body;

        if (!id) {
            return NextResponse.json({ success: false, error: "Blog ID is required" }, { status: 400 });
        }

        // Check if the blog exists
        const blog = await blogsCollection.findOne({ _id: new ObjectId(id) } as any);
        if (!blog) {
            return NextResponse.json({ success: false, error: "Blog not found" }, { status: 404 });
        }

        // If slug is being changed, check if the new slug is available
        if (slug && slug !== blog.slug) {
            const existingBlog = await blogsCollection.findOne({ slug: slug.toLowerCase().trim() });
            if (existingBlog) {
                return NextResponse.json(
                    { success: false, error: "A blog with this slug already exists" },
                    { status: 409 }
                );
            }
        }

        // Build update object
        const updateFields: any = {
            updatedAt: new Date(),
        };

        if (title !== undefined) updateFields.title = title;
        if (slug !== undefined) updateFields.slug = slug.toLowerCase().trim();
        if (content !== undefined) updateFields.content = content;
        if (seo !== undefined) updateFields.seo = { ...blog.seo, ...seo };
        if (active !== undefined) {
            updateFields.active = active;
            // Set publishedAt when activating for the first time
            if (active && !blog.publishedAt) {
                updateFields.publishedAt = new Date();
            }
        }
        if (publishedAt !== undefined) updateFields.publishedAt = publishedAt;

        await blogsCollection.updateOne(
            { _id: new ObjectId(id) } as any,
            { $set: updateFields }
        );

        const updatedBlog = await blogsCollection.findOne({ _id: new ObjectId(id) } as any);

        return NextResponse.json({ success: true, blog: updatedBlog });
    } catch (error: any) {
        console.error("Error updating blog:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// DELETE - Delete a blog
export async function DELETE(req: NextRequest) {
    if (!await requireAdminSession()) return unauthorizedResponse();

    try {
        const { db } = await connectToDatabase();
        const blogsCollection = db.collection<IBlog>(BLOG_COLLECTION);

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ success: false, error: "Blog ID is required" }, { status: 400 });
        }

        const result = await blogsCollection.deleteOne({ _id: new ObjectId(id) } as any);

        if (result.deletedCount === 0) {
            return NextResponse.json({ success: false, error: "Blog not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "Blog deleted successfully" });
    } catch (error: any) {
        console.error("Error deleting blog:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
