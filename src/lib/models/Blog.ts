import { ObjectId } from "mongodb";

export interface IBlog {
    _id?: ObjectId;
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

export const BLOG_COLLECTION = "blogs";
