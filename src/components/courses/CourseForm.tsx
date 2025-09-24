import React, { useState } from "react";

interface CourseFormProps {
  onSubmit: (course: { title: string; description: string }) => void;
  initialValues?: { title?: string; description?: string };
}

const CourseForm: React.FC<CourseFormProps> = ({ onSubmit, initialValues = {} }) => {
  const [title, setTitle] = useState(initialValues.title || "");
  const [description, setDescription] = useState(initialValues.description || "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    onSubmit({ title, description });
    setTitle("");
    setDescription("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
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
        rows={3}
      />
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Submit</button>
    </form>
  );
};

export default CourseForm;
