"use client";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

type ContentBlockTiptapEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

type LinkModalState = {
  open: boolean;
  displayText: string;
  url: string;
};

function normalizeUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(event) => {
        event.preventDefault();
        onClick();
      }}
      className={`rounded px-2 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "bg-primary-50 text-white"
          : "bg-white text-gray-700 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

export default function ContentBlockTiptapEditor({
  value,
  onChange,
  placeholder = "Write your paragraph...",
}: ContentBlockTiptapEditorProps) {
  const [mounted, setMounted] = useState(false);
  const [linkModal, setLinkModal] = useState<LinkModalState>({
    open: false,
    displayText: "",
    url: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
        code: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "content-block-tiptap-editor prose-headings:font-bold min-h-[140px] px-3 py-2 outline-none focus:outline-none",
        "data-placeholder": placeholder,
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    if (next !== current) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, value]);

  const openLinkModal = useCallback(() => {
    if (!editor) return;

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, " ");
    const existingUrl = editor.getAttributes("link").href ?? "";

    setLinkModal({
      open: true,
      displayText: selectedText.trim(),
      url: typeof existingUrl === "string" ? existingUrl : "",
    });
  }, [editor]);

  const closeLinkModal = () => {
    setLinkModal({ open: false, displayText: "", url: "" });
  };

  const insertLink = () => {
    if (!editor) return;

    const url = normalizeUrl(linkModal.url);
    if (!url) return;

    const { from, to, empty } = editor.state.selection;
    const text = linkModal.displayText.trim() || url;

    if (empty) {
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${url}">${text}</a>`)
        .run();
    } else if (text !== editor.state.doc.textBetween(from, to, " ").trim()) {
      editor
        .chain()
        .focus()
        .deleteSelection()
        .insertContent(`<a href="${url}">${text}</a>`)
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }

    closeLinkModal();
  };

  if (!editor) {
    return (
      <div className="min-h-[180px] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-400">
        Loading editor...
      </div>
    );
  }

  const linkDialog =
    mounted && linkModal.open
      ? createPortal(
          <Dialog
            open={linkModal.open}
            onClose={closeLinkModal}
            className="relative z-[9999]"
          >
            <DialogBackdrop className="fixed inset-0 bg-black/50" />
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <DialogPanel className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <h3 className="text-lg font-semibold text-gray-900">Link</h3>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Display text
                    </label>
                    <input
                      type="text"
                      value={linkModal.displayText}
                      onChange={(event) =>
                        setLinkModal((prev) => ({
                          ...prev,
                          displayText: event.target.value,
                        }))
                      }
                      placeholder="Text for the link (optional)"
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-50 focus:ring-1 focus:ring-primary-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Address
                    </label>
                    <input
                      type="url"
                      value={linkModal.url}
                      onChange={(event) =>
                        setLinkModal((prev) => ({
                          ...prev,
                          url: event.target.value,
                        }))
                      }
                      placeholder="Link to an existing webpage"
                      autoFocus
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-50 focus:ring-1 focus:ring-primary-50"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          insertLink();
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeLinkModal}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={insertLink}
                    disabled={!linkModal.url.trim()}
                    className="rounded-md bg-primary-50 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Insert
                  </button>
                </div>
              </DialogPanel>
            </div>
          </Dialog>,
          document.body,
        )
      : null;

  return (
    <>
      <div className="content-block-tiptap overflow-hidden rounded-md border border-gray-300 bg-white focus-within:border-primary-50">
        <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-2">
          <ToolbarButton
            title="Heading 1"
            active={editor.isActive("heading", { level: 1 })}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            H1
          </ToolbarButton>
          <ToolbarButton
            title="Heading 2"
            active={editor.isActive("heading", { level: 2 })}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            title="Heading 3"
            active={editor.isActive("heading", { level: 3 })}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            H3
          </ToolbarButton>
          <ToolbarButton
            title="Normal text"
            active={editor.isActive("paragraph")}
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            P
          </ToolbarButton>
          <span className="mx-1 w-px self-stretch bg-gray-300" />
          <ToolbarButton
            title="Bold"
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            B
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            I
          </ToolbarButton>
          <ToolbarButton
            title="Underline"
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            U
          </ToolbarButton>
          <ToolbarButton
            title="Link"
            active={editor.isActive("link")}
            onClick={openLinkModal}
          >
            Link
          </ToolbarButton>
          <span className="mx-1 w-px self-stretch bg-gray-300" />
          <ToolbarButton
            title="Bullet list"
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            • List
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            1. List
          </ToolbarButton>
          <ToolbarButton
            title="Clear formatting"
            onClick={() =>
              editor.chain().focus().unsetAllMarks().clearNodes().run()
            }
          >
            Clear
          </ToolbarButton>
        </div>

        <EditorContent editor={editor} />
      </div>
      {linkDialog}
    </>
  );
}
