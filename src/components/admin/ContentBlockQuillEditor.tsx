"use client";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import dynamic from "next/dynamic";
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type ReactQuillType from "react-quill";
import type { ReactQuillProps } from "react-quill";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(
  async () => {
    const { default: QuillComponent } = await import("react-quill");

    return forwardRef<ReactQuillType, ReactQuillProps>(
      function ContentBlockReactQuill(props, ref) {
        return <QuillComponent ref={ref} {...props} />;
      },
    );
  },
  { ssr: false },
);

type EditorRange = {
  index: number;
  length: number;
};

type LinkModalState = {
  open: boolean;
  displayText: string;
  url: string;
  range: EditorRange | null;
};

type ContentBlockQuillEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

function normalizeUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export default function ContentBlockQuillEditor({
  value,
  onChange,
  placeholder,
}: ContentBlockQuillEditorProps) {
  const quillRef = useRef<ReactQuillType>(null);
  const savedRangeRef = useRef<EditorRange | null>(null);
  const [mounted, setMounted] = useState(false);
  const [linkModal, setLinkModal] = useState<LinkModalState>({
    open: false,
    displayText: "",
    url: "",
    range: null,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const openLinkModal = useCallback(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const liveRange = editor.getSelection();
    const range = liveRange ?? savedRangeRef.current;

    let resolvedRange: EditorRange;
    if (range) {
      resolvedRange = { index: range.index, length: range.length };
    } else {
      const index = Math.max(0, editor.getLength() - 1);
      resolvedRange = { index, length: 0 };
    }

    const selectedText =
      resolvedRange.length > 0
        ? editor.getText(resolvedRange.index, resolvedRange.length)
        : "";
    const format = editor.getFormat(
      resolvedRange.index,
      resolvedRange.length || 1
    );
    const existingUrl = typeof format.link === "string" ? format.link : "";

    setLinkModal({
      open: true,
      displayText: selectedText.trim(),
      url: existingUrl,
      range: resolvedRange,
    });
  }, []);

  const openLinkModalRef = useRef(openLinkModal);
  openLinkModalRef.current = openLinkModal;

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [false, 1, 2, 3] }],
        ["bold", "italic", "underline"],
        ["link"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["clean"],
      ],
    }),
    []
  );

  const formats = useMemo(
    () => [
      "header",
      "bold",
      "italic",
      "underline",
      "link",
      "list",
      "bullet",
    ],
    []
  );

  useEffect(() => {
    const attachLinkHandler = () => {
      const editor = quillRef.current?.getEditor();
      if (!editor) return false;

      const toolbar = editor.getModule("toolbar") as {
        addHandler?: (name: string, handler: () => void) => void;
        container?: HTMLElement;
      };

      toolbar?.addHandler?.("link", () => {
        openLinkModalRef.current();
      });

      // Keep text selected when clicking toolbar buttons
      toolbar?.container?.addEventListener("mousedown", (event) => {
        event.preventDefault();
      });

      return true;
    };

    if (attachLinkHandler()) return;

    const timer = window.setTimeout(() => {
      attachLinkHandler();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectionChange = (range: EditorRange | null) => {
    if (range) {
      savedRangeRef.current = range;
    }
  };

  const closeLinkModal = () => {
    setLinkModal({
      open: false,
      displayText: "",
      url: "",
      range: null,
    });
  };

  const insertLink = () => {
    const editor = quillRef.current?.getEditor();
    if (!editor || !linkModal.range) return;

    const url = normalizeUrl(linkModal.url);
    if (!url) return;

    const { index, length } = linkModal.range;
    const text = linkModal.displayText.trim() || url;

    if (length > 0 && text === editor.getText(index, length).trim()) {
      editor.formatText(index, length, "link", url, "user");
      editor.setSelection(index + length, 0);
    } else {
      if (length > 0) {
        editor.deleteText(index, length);
      }
      editor.insertText(index, text, "link", url, "user");
      editor.setSelection(index + text.length, 0);
    }

    editor.focus();

    closeLinkModal();
  };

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
          document.body
        )
      : null;

  return (
    <>
      <div className="content-block-quill">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          onChangeSelection={handleSelectionChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
        />
      </div>
      {linkDialog}
    </>
  );
}
