import React from "react";
import SubscriptionStatus from "./SubscriptionStatus";
import CancelSubscriptionButton from "./CancelSubscriptionButton";
import BillingPortalButton from "./BillingPortalButton";

interface Course {
  id: string;
  title: string;
  description: string;
  teacher: { name: string };
  subscriptionStatus?: string;
}

interface CourseCardProps {
  course: Course;
}

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{course.title}</h2>
      <p className="text-gray-700">{course.description}</p>
      <div className="text-sm text-gray-500">Teacher: {course.teacher?.name}</div>
      <div className="flex items-center gap-2 mt-2">
        <SubscriptionStatus courseId={course.id} />
        <CancelSubscriptionButton courseId={course.id} />
        <BillingPortalButton />
      </div>
      <button className="mt-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">View Details</button>
    </div>
  );
};

export default CourseCard;
