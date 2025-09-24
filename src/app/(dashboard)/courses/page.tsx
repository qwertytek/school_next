'use client';
// Sample recent activity data
  const recentActivity = [
    { id: 1, type: 'enrolled', course: 'Introduction to Python', date: '2025-09-20' },
    { id: 2, type: 'viewed', course: 'Advanced JavaScript', date: '2025-09-22' },
  ];
import React from 'react';

export default function CoursesPage() {
  const courses = [
    {
      id: 1,
      title: 'Introduction to Python',
      description: 'Learn the basics of Python programming.',
      instructor: 'Jane Doe',
      thumbnail: 'https://via.placeholder.com/150',
        featured: true,
    },
    {
      id: 2,
      title: 'Advanced JavaScript',
      description: 'Deep dive into modern JavaScript features.',
      instructor: 'John Smith',
      thumbnail: 'https://via.placeholder.com/150',
        featured: false,
    },
    // Add more sample courses as needed
  ];

  const [search, setSearch] = React.useState('');
  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.description.toLowerCase().includes(search.toLowerCase()) ||
    course.instructor.toLowerCase().includes(search.toLowerCase())
  );

    const featuredCourses = courses.filter(course => course.featured);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Featured Courses Section */}
      {featuredCourses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 text-blue-700">Featured Courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {featuredCourses.map(course => (
              <div key={course.id} className="bg-blue-100 rounded-lg shadow p-4 flex flex-col border-2 border-blue-300">
                <img src={course.thumbnail} alt={course.title} className="rounded mb-4 h-32 object-cover" />
                <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
                <p className="text-gray-600 mb-2">{course.description}</p>
                <p className="text-sm text-gray-500 mb-4">Instructor: {course.instructor}</p>
                <button className="mt-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">View</button>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome, Jane Doe!</h1>
          <p className="text-gray-600 mt-1">Here are your available courses.</p>
        </div>
        <img src="https://via.placeholder.com/48" alt="User Avatar" className="rounded-full border shadow" />
      </div>
      {/* Upcoming Events Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-2 text-purple-700">Upcoming Events</h3>
        <ul className="bg-purple-50 rounded-lg shadow p-4 divide-y">
          <li className="py-2 flex justify-between items-center">
            <span className="font-medium">No upcoming events</span>
            <span className="text-gray-400 text-sm">-</span>
          </li>
        </ul>
      </div>
      {/* Quick Stats Section */}
      <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-blue-50 rounded-lg p-4 text-center shadow">
          <div className="text-2xl font-bold text-blue-700">{courses.length}</div>
          <div className="text-sm text-gray-600">Total Courses</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center shadow">
          <div className="text-2xl font-bold text-green-700">2</div>
          <div className="text-sm text-gray-600">Enrolled Courses</div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 text-center shadow">
          <div className="text-2xl font-bold text-yellow-700">0</div>
          <div className="text-sm text-gray-600">Assignments Due</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center shadow">
          <div className="text-2xl font-bold text-purple-700">0</div>
          <div className="text-sm text-gray-600">Upcoming Events</div>
        </div>
      </div>
      {/* Recent Activity Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-2">Recent Activity</h3>
        <ul className="bg-white rounded-lg shadow p-4 divide-y">
          {recentActivity.length > 0 ? (
            recentActivity.map(activity => (
              <li key={activity.id} className="py-2 flex justify-between items-center">
                <span>
                  {activity.type === 'enrolled' ? 'Enrolled in' : 'Viewed'} <span className="font-medium">{activity.course}</span>
                </span>
                <span className="text-gray-400 text-sm">{activity.date}</span>
              </li>
            ))
          ) : (
            <li className="py-2 text-gray-500">No recent activity.</li>
          )}
        </ul>
      </div>
      <h2 className="text-2xl font-semibold mb-6">Courses</h2>
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search courses..."
          className="w-full p-2 border rounded shadow-sm"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredCourses.length > 0 ? (
          filteredCourses.map(course => (
            <div key={course.id} className="bg-white rounded-lg shadow p-4 flex flex-col">
              <img src={course.thumbnail} alt={course.title} className="rounded mb-4 h-32 object-cover" />
              <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
              <p className="text-gray-600 mb-2">{course.description}</p>
              <p className="text-sm text-gray-500 mb-4">Instructor: {course.instructor}</p>
              <button className="mt-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">View</button>
            </div>
          ))
        ) : (
          <p className="col-span-3 text-center text-gray-500">No courses found.</p>
        )}
      </div>
    </div>
  );
}
