"use client";

import ContentBlockTiptapEditor from "@/components/admin/ContentBlockTiptapEditor";
import type { OpportunityContentBlock } from "@/constant/opportunityContentBlocks";
import { PhotoIcon } from "@heroicons/react/24/outline";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import toast from "react-hot-toast";

export type EditableSliderSlide = {
  id: string;
  src: string;
  file: File | null;
  preview: string | null;
  isUploading?: boolean;
};

export type EditableContentBlock =
  | { id: string; type: "text"; body: string }
  | {
      id: string;
      type: "image";
      src: string;
      caption: string;
      file: File | null;
      preview: string | null;
      isUploading?: boolean;
    }
  | {
      id: string;
      type: "slider";
      slides: EditableSliderSlide[];
      caption: string;
    }
  | { id: string; type: "video"; url: string; caption: string };

function createBlockId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createImageBlock(
  file?: File
): Extract<EditableContentBlock, { type: "image" }> {
  return {
    id: createBlockId(),
    type: "image",
    src: "",
    caption: "",
    file: file ?? null,
    preview: file ? URL.createObjectURL(file) : null,
    isUploading: Boolean(file),
  };
}

function createSliderSlide(file?: File): EditableSliderSlide {
  return {
    id: createBlockId(),
    src: "",
    file: file ?? null,
    preview: file ? URL.createObjectURL(file) : null,
    isUploading: Boolean(file),
  };
}

function createSliderBlock(
  files: File[] = []
): Extract<EditableContentBlock, { type: "slider" }> {
  return {
    id: createBlockId(),
    type: "slider",
    slides: files.map((file) => createSliderSlide(file)),
    caption: "",
  };
}

export function createDefaultEditableBlocks(): EditableContentBlock[] {
  return [{ id: createBlockId(), type: "text", body: "" }];
}

export function contentBlocksToEditable(
  blocks: OpportunityContentBlock[]
): EditableContentBlock[] {
  if (!blocks.length) {
    return createDefaultEditableBlocks();
  }

  return blocks.map((block) => {
    if (block.type === "text") {
      return { id: createBlockId(), type: "text", body: block.body };
    }

    if (block.type === "image") {
      return {
        id: createBlockId(),
        type: "image",
        src: block.src,
        caption: block.caption ?? "",
        file: null,
        preview: block.src,
      };
    }

    if (block.type === "slider") {
      return {
        id: createBlockId(),
        type: "slider",
        caption: block.caption ?? "",
        slides: block.images.map((src) => ({
          id: createBlockId(),
          src,
          file: null,
          preview: src,
        })),
      };
    }

    return {
      id: createBlockId(),
      type: "video",
      url: block.url,
      caption: block.caption ?? "",
    };
  });
}

type OpportunityContentBlocksEditorProps = {
  blocks: EditableContentBlock[];
  onChange: (
    updater:
      | EditableContentBlock[]
      | ((prev: EditableContentBlock[]) => EditableContentBlock[])
  ) => void;
  onUploadImage: (file: File) => Promise<string>;
};

function BlockToolbar({
  index,
  total,
  label,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  index: number;
  total: number;
  label?: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label ?? `Block ${index + 1}`}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Move block up"
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
          aria-label="Move block down"
        >
          <ChevronDown className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={total === 1}
          className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-30"
          aria-label="Remove block"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}

function previewIsUnoptimized(preview: string) {
  return (
    preview.startsWith("blob:") ||
    preview.startsWith("http") ||
    preview.startsWith("/")
  );
}

export default function OpportunityContentBlocksEditor({
  blocks,
  onChange,
  onUploadImage,
}: OpportunityContentBlocksEditorProps) {
  const sliderInputRef = useRef<HTMLInputElement>(null);
  const pendingSliderBlockIdRef = useRef<string | null>(null);

  const updateBlockById = (
    blockId: string,
    updater: (block: EditableContentBlock) => EditableContentBlock
  ) => {
    onChange((prev) =>
      prev.map((block) => (block.id === blockId ? updater(block) : block))
    );
  };

  const updateBlock = (
    index: number,
    updater: (block: EditableContentBlock) => EditableContentBlock
  ) => {
    onChange((prev) =>
      prev.map((block, blockIndex) =>
        blockIndex === index ? updater(block) : block
      )
    );
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    onChange((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;

      const nextBlocks = [...prev];
      [nextBlocks[index], nextBlocks[targetIndex]] = [
        nextBlocks[targetIndex],
        nextBlocks[index],
      ];
      return nextBlocks;
    });
  };

  const removeBlock = (index: number) => {
    onChange((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((_, blockIndex) => blockIndex !== index);
    });
  };

  const addBlock = (type: EditableContentBlock["type"]) => {
    const newBlock: EditableContentBlock =
      type === "text"
        ? { id: createBlockId(), type: "text", body: "" }
        : type === "image"
          ? createImageBlock()
          : type === "slider"
            ? createSliderBlock()
            : { id: createBlockId(), type: "video", url: "", caption: "" };

    onChange((prev) => [...prev, newBlock]);
    return newBlock;
  };

  const uploadImageBlock = async (blockId: string, file: File) => {
    updateBlockById(blockId, (block) => {
      if (block.type !== "image") return block;
      return {
        ...block,
        file,
        preview: URL.createObjectURL(file),
        isUploading: true,
      };
    });

    try {
      const uploadedUrl = await onUploadImage(file);
      updateBlockById(blockId, (block) => {
        if (block.type !== "image") return block;
        return {
          ...block,
          src: uploadedUrl,
          file: null,
          preview: uploadedUrl,
          isUploading: false,
        };
      });
    } catch (error: unknown) {
      updateBlockById(blockId, (block) => {
        if (block.type !== "image") return block;
        return {
          ...block,
          file: null,
          preview: block.src || null,
          isUploading: false,
        };
      });
      const message =
        error instanceof Error ? error.message : "Failed to upload image block";
      toast.error(message);
    }
  };

  const uploadSliderSlide = async (
    blockId: string,
    slideId: string,
    file: File
  ) => {
    updateBlockById(blockId, (block) => {
      if (block.type !== "slider") return block;
      return {
        ...block,
        slides: block.slides.map((slide) =>
          slide.id === slideId
            ? {
                ...slide,
                file,
                preview: URL.createObjectURL(file),
                isUploading: true,
              }
            : slide
        ),
      };
    });

    try {
      const uploadedUrl = await onUploadImage(file);
      updateBlockById(blockId, (block) => {
        if (block.type !== "slider") return block;
        return {
          ...block,
          slides: block.slides.map((slide) =>
            slide.id === slideId
              ? {
                  ...slide,
                  src: uploadedUrl,
                  file: null,
                  preview: uploadedUrl,
                  isUploading: false,
                }
              : slide
          ),
        };
      });
    } catch (error: unknown) {
      updateBlockById(blockId, (block) => {
        if (block.type !== "slider") return block;
        return {
          ...block,
          slides: block.slides.map((slide) =>
            slide.id === slideId
              ? {
                  ...slide,
                  file: null,
                  preview: slide.src || null,
                  isUploading: false,
                }
              : slide
          ),
        };
      });
      const message =
        error instanceof Error ? error.message : "Failed to upload slider photo";
      toast.error(message);
    }
  };

  const addPhotosToSlider = async (blockId: string, files: File[]) => {
    if (!files.length) return;

    const newSlides = files.map((file) => createSliderSlide(file));

    onChange((prev) =>
      prev.map((block) =>
        block.id === blockId && block.type === "slider"
          ? { ...block, slides: [...block.slides, ...newSlides] }
          : block
      )
    );

    await Promise.all(
      newSlides.map((slide) => {
        if (!slide.file) return Promise.resolve();
        return uploadSliderSlide(blockId, slide.id, slide.file);
      })
    );
  };

  const removeSliderSlide = (blockId: string, slideId: string) => {
    updateBlockById(blockId, (block) => {
      if (block.type !== "slider") return block;
      return {
        ...block,
        slides: block.slides.filter((slide) => slide.id !== slideId),
      };
    });
  };

  const moveSliderSlide = (
    blockId: string,
    slideIndex: number,
    direction: -1 | 1
  ) => {
    updateBlockById(blockId, (block) => {
      if (block.type !== "slider") return block;

      const targetIndex = slideIndex + direction;
      if (targetIndex < 0 || targetIndex >= block.slides.length) return block;

      const slides = [...block.slides];
      [slides[slideIndex], slides[targetIndex]] = [
        slides[targetIndex],
        slides[slideIndex],
      ];

      return { ...block, slides };
    });
  };

  const openSliderPicker = (blockId: string) => {
    pendingSliderBlockIdRef.current = blockId;
    sliderInputRef.current?.click();
  };

  const handleAddSlider = () => {
    const sliderBlock = addBlock("slider");
    if (sliderBlock.type === "slider") {
      openSliderPicker(sliderBlock.id);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Details Page Content
        </label>
        <p className="mt-1 text-xs text-gray-500">
          Build the details page with text, a photo slider (like the home hero),
          single images, and videos. Reorder blocks with the arrows.
        </p>
      </div>

      {blocks.map((block, index) => (
        <div
          key={block.id}
          className="rounded-lg border border-gray-200 bg-gray-50 p-4"
        >
          <BlockToolbar
            index={index}
            total={blocks.length}
            label={
              block.type === "slider"
                ? `Image Slider · Block ${index + 1}`
                : undefined
            }
            onMoveUp={() => moveBlock(index, -1)}
            onMoveDown={() => moveBlock(index, 1)}
            onRemove={() => removeBlock(index)}
          />

          {block.type === "text" ? (
            <div className="mt-3">
              <ContentBlockTiptapEditor
                value={block.body}
                onChange={(value) =>
                  updateBlock(index, (current) =>
                    current.type === "text"
                      ? { ...current, body: value }
                      : current
                  )
                }
                placeholder="Write your paragraph..."
              />
            </div>
          ) : null}

          {block.type === "image" ? (
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-4">
                {block.preview ? (
                  <Image
                    src={block.preview}
                    alt="Block preview"
                    width={96}
                    height={64}
                    className="h-16 w-24 rounded-md object-cover"
                    unoptimized={previewIsUnoptimized(block.preview)}
                  />
                ) : null}
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-3 text-sm text-gray-600">
                  <PhotoIcon className="size-5" />
                  {block.isUploading ? "Uploading..." : "Upload image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={block.isUploading}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadImageBlock(block.id, file);
                      event.target.value = "";
                    }}
                  />
                </label>
              </div>
              <input
                value={block.caption}
                onChange={(event) =>
                  updateBlock(index, (current) =>
                    current.type === "image"
                      ? { ...current, caption: event.target.value }
                      : current
                  )
                }
                placeholder="Image caption (optional)"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {block.type === "slider" ? (
            <div className="mt-3 space-y-3">
              <p className="text-xs text-gray-500">
                Photos appear as a swipeable slider on the details page, similar
                to the home page hero.
              </p>

              {block.slides.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {block.slides.map((slide, slideIndex) => (
                    <div
                      key={slide.id}
                      className="relative rounded-md border border-gray-200 bg-white p-2"
                    >
                      {slide.preview ? (
                        <Image
                          src={slide.preview}
                          alt={`Slider photo ${slideIndex + 1}`}
                          width={88}
                          height={64}
                          className="h-16 w-[88px] rounded object-cover"
                          unoptimized={previewIsUnoptimized(slide.preview)}
                        />
                      ) : (
                        <div className="flex h-16 w-[88px] items-center justify-center rounded bg-gray-100 text-xs text-gray-400">
                          {slide.isUploading ? "..." : "Empty"}
                        </div>
                      )}

                      <div className="mt-1 flex items-center justify-center gap-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            moveSliderSlide(block.id, slideIndex, -1)
                          }
                          disabled={slideIndex === 0}
                          className="rounded p-0.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                          aria-label="Move photo left"
                        >
                          <ChevronLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSliderSlide(block.id, slide.id)}
                          className="rounded p-0.5 text-red-500 hover:bg-red-50"
                          aria-label="Remove photo"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            moveSliderSlide(block.id, slideIndex, 1)
                          }
                          disabled={slideIndex === block.slides.length - 1}
                          className="rounded p-0.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                          aria-label="Move photo right"
                        >
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => openSliderPicker(block.id)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-4 text-sm text-gray-600 hover:bg-gray-50"
              >
                <PhotoIcon className="size-5" />
                Add photos to slider
              </button>

              <input
                value={block.caption}
                onChange={(event) =>
                  updateBlock(index, (current) =>
                    current.type === "slider"
                      ? { ...current, caption: event.target.value }
                      : current
                  )
                }
                placeholder="Slider caption (optional)"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          ) : null}

          {block.type === "video" ? (
            <div className="mt-3 space-y-3">
              <input
                value={block.url}
                onChange={(event) =>
                  updateBlock(index, (current) =>
                    current.type === "video"
                      ? { ...current, url: event.target.value }
                      : current
                  )
                }
                placeholder="YouTube or Vimeo URL"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
              <input
                value={block.caption}
                onChange={(event) =>
                  updateBlock(index, (current) =>
                    current.type === "video"
                      ? { ...current, caption: event.target.value }
                      : current
                  )
                }
                placeholder="Video caption (optional)"
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          ) : null}
        </div>
      ))}

      <input
        ref={sliderInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          const blockId = pendingSliderBlockIdRef.current;
          const files = event.target.files;
          if (blockId && files?.length) {
            void addPhotosToSlider(blockId, Array.from(files));
          }
          pendingSliderBlockIdRef.current = null;
          event.target.value = "";
        }}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => addBlock("text")}
          className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="size-4" />
          Add Text
        </button>
        <button
          type="button"
          onClick={() => addBlock("image")}
          className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="size-4" />
          Add Image
        </button>
        <button
          type="button"
          onClick={handleAddSlider}
          className="inline-flex items-center gap-1 rounded-md border border-primary-50 bg-primary-50/10 px-3 py-2 text-sm font-medium text-primary-50 hover:bg-primary-50/15"
        >
          <PhotoIcon className="size-4" />
          Add Slider
        </button>
        <button
          type="button"
          onClick={() => addBlock("video")}
          className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <Plus className="size-4" />
          Add Video
        </button>
      </div>
    </div>
  );
}
