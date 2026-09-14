"use client";

import { useEffect, useMemo, useState } from "react";
import {
  apiGet,
  apiPost,
  apiDelete,
} from "@/lib/api";

type DocumentItem = {
  id: number;
  name: string;
  type: string;
  description: string;
  file_path: string;
  file_url?: string;
  created_at: string;
};

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingDocuments, setLoadingDocuments] =
    useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [previewDocument, setPreviewDocument] =
    useState<DocumentItem | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(
    null
  );

  // ==========================================================
  // LOAD DOCUMENTS
  // ==========================================================

  async function loadDocuments(showRefresh = false) {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoadingDocuments(true);
      }

      setError("");

      const response = await apiGet("/documents");

      const data = await response.json();

      setDocuments(data);
    } catch (err) {
      console.error(err);

      setError(
        "Could not load documents. Make sure the backend is running."
      );
    } finally {
      setLoadingDocuments(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  // ==========================================================
  // UPLOAD DOCUMENT
  // ==========================================================

  async function addDocument(
    event: React.FormEvent
  ) {
    event.preventDefault();

    setError("");

    if (!selectedFile) {
      setError("Please select a file.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);
      formData.append(
        "description",
        description.trim()
      );

      /*
       * IMPORTANT:
       * apiPost automatically adds the JWT Authorization
       * header while preserving FormData.
       */
      const response = await apiPost(
        "/documents",
        formData
      );

      const newDocument =
        await response.json();

      setDocuments((current) => [
        newDocument,
        ...current,
      ]);

      setName("");
      setDescription("");
      setSelectedFile(null);
      setShowForm(false);

      const fileInput =
        document.getElementById(
          "document-file"
        ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload document"
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // GET AUTHENTICATED DOCUMENT
  // ==========================================================

  async function getAuthenticatedDocumentUrl(
    documentItem: DocumentItem
  ) {
    try {
      setError("");

      const response = await apiGet(
        `/documents/${documentItem.id}/open`
      );

      const blob = await response.blob();

      return URL.createObjectURL(blob);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to open document."
      );

      return null;
    }
  }

  // ==========================================================
  // OPEN DOCUMENT
  // ==========================================================

  async function openDocument(
    documentItem: DocumentItem
  ) {
    setError("");

    const url =
      await getAuthenticatedDocumentUrl(
        documentItem
      );

    if (!url) {
      return;
    }

    if (
      documentItem.type.toLowerCase() ===
      "pdf"
    ) {
      setPreviewDocument(documentItem);
      setPreviewUrl(url);
      return;
    }

    const newWindow = window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    if (!newWindow) {
      setError(
        "The browser blocked the document window. Please allow pop-ups for LifeOS."
      );

      URL.revokeObjectURL(url);
    }
  }

  // ==========================================================
  // DELETE DOCUMENT
  // ==========================================================

  async function deleteDocument(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      await apiDelete(
        `/documents/${id}`
      );

      if (previewDocument?.id === id) {
        closePreview();
      }

      setDocuments((current) =>
        current.filter(
          (document) =>
            document.id !== id
        )
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete document"
      );
    }
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  const filteredDocuments = useMemo(() => {
    const searchValue =
      search.trim().toLowerCase();

    if (!searchValue) {
      return documents;
    }

    return documents.filter(
      (document) =>
        `${document.name} ${document.type} ${document.description}`
          .toLowerCase()
          .includes(searchValue)
    );
  }, [documents, search]);

  // ==========================================================
  // DOCUMENT TYPE COUNTS
  // ==========================================================

  const pdfCount = documents.filter(
    (document) =>
      document.type.toLowerCase() === "pdf"
  ).length;

  const wordCount = documents.filter(
    (document) =>
      document.type.toLowerCase() === "word"
  ).length;

  const excelCount = documents.filter(
    (document) =>
      document.type.toLowerCase() === "excel"
  ).length;

  // ==========================================================
  // FILE ICON
  // ==========================================================

  function getFileIcon(type: string) {
    switch (type.toLowerCase()) {
      case "pdf":
        return "PDF";

      case "word":
        return "DOC";

      case "excel":
        return "XLS";

      case "powerpoint":
        return "PPT";

      case "image":
        return "IMG";

      case "text":
        return "TXT";

      default:
        return "FILE";
    }
  }

  function getFileIconClasses(
    type: string
  ) {
    switch (type.toLowerCase()) {
      case "pdf":
        return "bg-red-50 text-red-600 border-red-100";

      case "word":
        return "bg-blue-50 text-blue-600 border-blue-100";

      case "excel":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";

      case "powerpoint":
        return "bg-orange-50 text-orange-600 border-orange-100";

      case "image":
        return "bg-violet-50 text-violet-600 border-violet-100";

      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  }

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  function formatDate(value: string) {
    if (!value) {
      return "Unknown";
    }

    try {
      const date = new Date(value);

      if (Number.isNaN(date.getTime())) {
        return value;
      }

      return date.toLocaleDateString(
        undefined,
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
      );
    } catch {
      return value;
    }
  }

  // ==========================================================
  // CLOSE PREVIEW
  // ==========================================================

  function closePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(null);
    setPreviewDocument(null);
  }

  // ==========================================================
  // ESCAPE KEY
  // ==========================================================

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        closePreview();
      }
    }

    if (previewDocument) {
      window.addEventListener(
        "keydown",
        handleKeyDown
      );
    }

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [previewDocument, previewUrl]);

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <main className="min-h-screen px-5 py-8 md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="lifeos-status-dot" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                LifeOS / Documents
              </span>
            </div>

            <h1 className="lifeos-gradient-text text-4xl font-bold tracking-tight md:text-5xl">
              Documents
            </h1>

            <p className="mt-2 max-w-xl text-sm text-slate-500 md:text-base">
              Store, search, preview, and organize your important files.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                loadDocuments(true)
              }
              disabled={refreshing}
              className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

            <button
              type="button"
              onClick={() => {
                setError("");
                setShowForm(true);
              }}
              className="lifeos-button"
            >
              + Add Document
            </button>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/80 px-5 py-4 text-sm text-red-700 shadow-sm">
            {error}
          </div>
        )}

        {/* STATS */}

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                ALL
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {documents.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Stored documents
            </p>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                PDF
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-xs font-bold text-red-600">
                PDF
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {pdfCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              PDF documents
            </p>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Word
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-600">
                DOC
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {wordCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Word documents
            </p>
          </div>

          <div className="lifeos-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Excel
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-600">
                XLS
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {excelCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Spreadsheet files
            </p>
          </div>
        </div>

        {/* SEARCH */}

        <div className="lifeos-card mt-6 p-4">
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
              ⌕
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by document name, type, or description..."
              className="w-full rounded-xl border border-slate-200 bg-white/70 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        {/* LIST HEADER */}

        <div className="mt-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your documents
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing{" "}
              {filteredDocuments.length}{" "}
              of {documents.length}{" "}
              documents
            </p>
          </div>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Clear search
            </button>
          )}
        </div>

        {/* LOADING */}

        {loadingDocuments ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(
              (item) => (
                <div
                  key={item}
                  className="lifeos-card animate-pulse p-6"
                >
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-xl bg-slate-200" />

                    <div className="flex-1">
                      <div className="h-4 w-3/4 rounded bg-slate-200" />

                      <div className="mt-2 h-3 w-1/4 rounded bg-slate-100" />
                    </div>
                  </div>

                  <div className="mt-6 h-10 rounded bg-slate-100" />

                  <div className="mt-5 h-9 rounded bg-slate-100" />
                </div>
              )
            )}
          </div>
        ) : filteredDocuments.length ===
          0 ? (
          /* EMPTY */

          <div className="lifeos-card mt-4 border-dashed p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-bold text-indigo-600">
              FILE
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              {search
                ? "No documents found"
                : "No documents yet"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {search
                ? "Try searching with a different document name, type, or description."
                : "Upload your first document to start building your LifeOS knowledge base."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setShowForm(true);
                }}
                className="lifeos-button mt-6"
              >
                + Add Document
              </button>
            )}
          </div>
        ) : (
          /* DOCUMENT GRID */

          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredDocuments.map(
              (document) => (
                <div
                  key={document.id}
                  className="lifeos-card group p-6"
                >
                  {/* HEADER */}

                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-[10px] font-bold tracking-wide ${getFileIconClasses(
                        document.type
                      )}`}
                    >
                      {getFileIcon(
                        document.type
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className="truncate text-sm font-bold text-slate-900"
                        title={document.name}
                      >
                        {document.name}
                      </h3>

                      <div className="mt-2 flex items-center gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {document.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* DESCRIPTION */}

                  <div className="mt-5 min-h-[52px]">
                    <p className="line-clamp-3 text-sm leading-6 text-slate-500">
                      {document.description ||
                        "No description provided."}
                    </p>
                  </div>

                  {/* DATE */}

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Added
                      </span>

                      <span className="text-xs font-medium text-slate-600">
                        {formatDate(
                          document.created_at
                        )}
                      </span>
                    </div>
                  </div>

                  {/* ACTIONS */}

                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openDocument(
                          document
                        )
                      }
                      className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800"
                    >
                      {document.type.toLowerCase() ===
                      "pdf"
                        ? "Preview"
                        : "Open"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        deleteDocument(
                          document.id
                        )
                      }
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* FOOTER */}

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-center text-xs text-slate-400 sm:flex-row">
          <p>
            LifeOS Document Management
          </p>

          <p>
            {documents.length} stored ·{" "}
            {pdfCount} PDF ·{" "}
            {wordCount} Word ·{" "}
            {excelCount} Excel
          </p>
        </div>
      </div>

      {/* ======================================================
          ADD DOCUMENT MODAL
      ====================================================== */}

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-5 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
                event.currentTarget &&
              !loading
            ) {
              setShowForm(false);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-3xl border border-white/50 bg-white p-6 shadow-2xl md:p-7">

            {/* MODAL HEADER */}

            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600">
                  FILE
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Add Document
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Upload a document to your LifeOS.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!loading) {
                    setShowForm(false);
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={addDocument}
              className="mt-7 space-y-5"
            >

              {/* FILE */}

              <div>
                <label
                  htmlFor="document-file"
                  className="text-sm font-semibold text-slate-700"
                >
                  Select document
                </label>

                <label
                  htmlFor="document-file"
                  className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xs font-bold text-indigo-600 shadow-sm">
                    UPLOAD
                  </span>

                  <span className="mt-3 text-sm font-semibold text-slate-700">
                    {selectedFile
                      ? selectedFile.name
                      : "Choose a file"}
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    Click to browse your computer
                  </span>

                  <input
                    id="document-file"
                    type="file"
                    onChange={(event) => {
                      const file =
                        event.target.files?.[0] ||
                        null;

                      setSelectedFile(file);

                      if (
                        file &&
                        !name.trim()
                      ) {
                        setName(
                          file.name
                        );
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              {/* NAME */}

              <div>
                <label
                  htmlFor="document-name"
                  className="text-sm font-semibold text-slate-700"
                >
                  Document name
                </label>

                <input
                  id="document-name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  placeholder="e.g. DBMS Assignment"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10"
                />

                <p className="mt-1.5 text-[11px] text-slate-400">
                  The current backend uses the uploaded filename as the stored document name.
                </p>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label
                  htmlFor="document-description"
                  className="text-sm font-semibold text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="document-description"
                  value={description}
                  onChange={(event) =>
                    setDescription(
                      event.target.value
                    )
                  }
                  placeholder="What is this document about?"
                  rows={4}
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* BUTTONS */}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  disabled={loading}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !selectedFile
                  }
                  className="lifeos-button disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading
                    ? "Uploading..."
                    : "Upload Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================
          PDF PREVIEW MODAL
      ====================================================== */}

      {previewDocument &&
        previewUrl && (
          <div
            className="fixed inset-0 z-[60] flex flex-col bg-slate-950/80 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closePreview();
              }
            }}
          >
            {/* PREVIEW HEADER */}

            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-lg md:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[10px] font-bold text-red-600">
                  PDF
                </div>

                <div className="min-w-0">
                  <h2
                    className="truncate text-sm font-bold text-slate-900"
                    title={
                      previewDocument.name
                    }
                  >
                    {previewDocument.name}
                  </h2>

                  <p className="text-xs text-slate-500">
                    PDF Preview
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">

                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:inline-flex"
                >
                  Open in new tab
                </a>

                <button
                  type="button"
                  onClick={closePreview}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Close PDF preview"
                >
                  ×
                </button>
              </div>
            </div>

            {/* PDF VIEWER */}

            <div className="min-h-0 flex-1 bg-slate-800 p-2 md:p-4">
              <iframe
                src={previewUrl}
                title={previewDocument.name}
                className="h-full w-full rounded-xl bg-white shadow-2xl"
              />
            </div>
          </div>
        )}
    </main>
  );
}