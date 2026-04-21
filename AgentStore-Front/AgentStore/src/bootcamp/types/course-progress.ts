export type CourseModuleProgressSummary = {
  moduleId: string;
  title: string;
  order: number;
  totalLessons: number;
  completedLessons: number;
  percentComplete: number;
};

export type CourseProgressSummary = {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percentComplete: number;
  modules: CourseModuleProgressSummary[];
  courseCompleted: boolean;
};
