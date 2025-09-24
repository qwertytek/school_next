import React, { useState } from "react";

interface CourseEditorProps {
  initialCourse?: {
    id?: string;
    title?: string;
    description?: string;
  };
  onSave?: (course: { title: string; description: string }) => void;
}

const CourseEditor: React.FC<CourseEditorProps> = ({ initialCourse = {}, onSave }) => {
  const [title, setTitle] = useState(initialCourse.title || "");
  const [description, setDescription] = useState(initialCourse.description || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setLoading(true);
    try {
      // Call API or parent handler
      if (onSave) {
        await onSave({ title, description });
      } else {
        // Example API call
        const res = await fetch(initialCourse.id ? `/api/courses/${initialCourse.id}` : "/api/courses", {
          method: initialCourse.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description }),
        });
        if (!res.ok) throw new Error("Failed to save course");
      }
      setTitle("");
      setDescription("");
    } catch (err: any) {
      setError(err.message || "Error saving course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-4 border rounded bg-white flex flex-col gap-3">
      <h2 className="text-lg font-semibold mb-2">{initialCourse.id ? "Edit Course" : "Create Course"}</h2>
      <input
        type="text"
        placeholder="Course Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="border px-2 py-1 rounded"
        required
      />
      <textarea
        placeholder="Course Description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        className="border px-2 py-1 rounded"
        rows={4}
      />
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        {loading ? "Saving..." : initialCourse.id ? "Update Course" : "Create Course"}
      </button>
    </form>
  );
};

export default CourseEditor;
