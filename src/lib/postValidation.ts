import { z } from "zod";

import {
  blocksToPlainContent,
  legacyContentToBlocks,
  type OpportunityContentBlock,
} from "@/constant/opportunityContentBlocks";
import { opportunityContentBlockSchema } from "@/lib/opportunityValidation";

export function resolvePostContent(input: {
  description?: string;
  contentBlocks?: OpportunityContentBlock[];
}) {
  const contentBlocks =
    input.contentBlocks && input.contentBlocks.length > 0
      ? input.contentBlocks
      : legacyContentToBlocks(input.description ?? "");

  const description =
    input.description?.trim() || blocksToPlainContent(contentBlocks) || " ";

  return { description, contentBlocks };
}

export function normalizePostCategoryIds(
  categoryIds?: string[] | null,
  categoryId?: string | null,
) {
  const ids = [
    ...(Array.isArray(categoryIds) ? categoryIds : []),
    ...(categoryId ? [categoryId] : []),
  ]
    .map((id) => id.trim())
    .filter(Boolean);

  return [...new Set(ids)];
}

const postWriteBaseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  excerpt: z.string().min(1, "Excerpt is required"),
  author: z.string().min(1, "Author is required"),
  categoryId: z.string().optional(),
  categoryIds: z.array(z.string().min(1)).optional(),
  postDate: z.string().min(1, "Post date is required"),
  showInHome: z.boolean().optional(),
  published: z.boolean().optional(),
  authorImage: z.object({
    image: z.string().min(1, "Card image is required"),
  }),
  description: z.string().optional(),
  contentBlocks: z.array(opportunityContentBlockSchema).optional(),
});

export const postWriteSchema = postWriteBaseSchema
  .refine(
    (data) =>
      normalizePostCategoryIds(data.categoryIds, data.categoryId).length > 0,
    {
      message: "Select at least one category",
      path: ["categoryIds"],
    }
  )
  .refine(
    (data) => {
      const { contentBlocks } = resolvePostContent(data);
      return contentBlocks.length > 0;
    },
    {
      message: "Add at least one content block",
      path: ["contentBlocks"],
    }
  );

export const postUpdateSchema = postWriteBaseSchema
  .partial()
  .refine(
    (data) => {
      if (data.categoryIds === undefined && data.categoryId === undefined) {
        return true;
      }

      return (
        normalizePostCategoryIds(data.categoryIds, data.categoryId).length > 0
      );
    },
    {
      message: "Select at least one category",
      path: ["categoryIds"],
    }
  )
  .refine(
    (data) => {
      if (!data.description && !data.contentBlocks) {
        return true;
      }

      const { contentBlocks } = resolvePostContent({
        description: data.description,
        contentBlocks: data.contentBlocks,
      });
      return contentBlocks.length > 0;
    },
    {
      message: "Add at least one content block",
      path: ["contentBlocks"],
    }
  );
