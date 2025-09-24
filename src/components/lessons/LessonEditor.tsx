import React, { useState } from "react";

interface LessonEditorProps {
  initialLesson?: {
    id?: string;
    title?: string;
    contentUrl?: string;
    published?: boolean;
  };
  onSave?: (lesson: { title: string; contentUrl: string; published: boolean }) => void;
}

const LessonEditor: React.FC<LessonEditorProps> = ({ initialLesson = {}, onSave }) => {
  const [title, setTitle] = useState(initialLesson.title || "");
  const [contentUrl, setContentUrl] = useState(initialLesson.contentUrl || "");
  const [published, setPublished] = useState(initialLesson.published || false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim() || !contentUrl.trim()) {
      setError("Title and content URL are required");
      return;
    }
    setLoading(true);
    try {
      if (onSave) {
        await onSave({ title, contentUrl, published });
      } else {
        // Example API call
        const res = await fetch(initialLesson.id ? `/api/lessons/${initialLesson.id}` : "/api/lessons", {
          method: initialLesson.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, contentUrl, published }),
        });
        if (!res.ok) throw new Error("Failed to save lesson");
      }
      setTitle("");
      setContentUrl("");
    } catch (err: any) {
      setError(err.message || "Error saving lesson");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 border rounded bg-white flex flex-col gap-3">
      <h2 className="text-lg font-semibold mb-2">{initialLesson.id ? "Edit Lesson" : "Create Lesson"}</h2>
      <input
        type="text"
        placeholder="Lesson Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="border px-2 py-1 rounded"
        required
      />
      <input
        type="text"
        placeholder="Content URL (e.g. video, PDF)"
        value={contentUrl}
        onChange={e => setContentUrl(e.target.value)}
        className="border px-2 py-1 rounded"
        required
      />
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={published}
          onChange={e => setPublished(e.target.checked)}
        />
        Published
      </label>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        {loading ? "Saving..." : initialLesson.id ? "Update Lesson" : "Create Lesson"}
      </button>
    </form>
  );
};

export default LessonEditor;
