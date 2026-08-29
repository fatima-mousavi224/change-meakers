import type { Prisma } from "@prisma/client";

export type UserRole = "ADMIN" | "USER";

export type User = {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
  password: string | null;
  createdAt: Date;
  updatedAt: Date;
  role: UserRole;
  resetToken: string | null;
  resetTokenExpiry: Date | null;
};

export type PostImage = {
  image: string;
};

export type Post = {
  id: string;
  shortId?: string | null;
  slug?: string | null;
  title: string;
  excerpt?: string | null;
  description: string;
  contentBlocks?: Prisma.JsonValue | null;
  author: string;
  authorImage: PostImage | null;
  categoryId: string | null;
  categoryIds: string[];
  postImages: PostImage[];
  postDate: Date | null;
  showInHome: boolean;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};
