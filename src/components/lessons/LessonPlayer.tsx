import React from "react";

interface LessonPlayerProps {
  lesson: {
    id: string;
    title: string;
    contentUrl: string;
    published: boolean;
  };
}

const LessonPlayer: React.FC<LessonPlayerProps> = ({ lesson }) => {
  // Simple content type detection
  const isVideo = lesson.contentUrl.endsWith(".mp4") || lesson.contentUrl.includes("youtube.com");
  const isPdf = lesson.contentUrl.endsWith(".pdf");

  return (
    <div className="max-w-2xl mx-auto p-4 border rounded bg-white flex flex-col gap-4">
      <h2 className="text-xl font-bold">{lesson.title}</h2>
      {isVideo ? (
        <video controls src={lesson.contentUrl} className="w-full h-64 bg-black" />
      ) : isPdf ? (
        <iframe src={lesson.contentUrl} className="w-full h-96 border" title="PDF Viewer" />
      ) : (
        <a href={lesson.contentUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View Content</a>
      )}
      {!lesson.published && (
        <div className="text-red-600 font-semibold">This lesson is not published yet.</div>
      )}
    </div>
  );
};

export default LessonPlayer;
