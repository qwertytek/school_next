import React, { useState, useEffect } from "react";
import CourseCard from "./CourseCard";

interface Course {
  id: string;
  title: string;
  description: string;
  teacher: { name: string };
  subscriptionStatus?: string;
}

interface CourseListProps {
  initialCourses?: Course[];
}

const PAGE_SIZE = 10;

const CourseList: React.FC<CourseListProps> = ({ initialCourses = [] }) => {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Fetch courses from API with filter and pagination
    async function fetchCourses() {
      const res = await fetch(`/api/courses?page=${page}&limit=${PAGE_SIZE}&filter=${filter}`);
      const data = await res.json();
      setCourses(data.courses);
      setTotalPages(data.pagination.pages);
    }
    fetchCourses();
  }, [page, filter]);

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Filter by title..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(course => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-3 py-1 border rounded">Prev</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1 border rounded">Next</button>
      </div>
    </div>
  );
};

export default CourseList;
