export type Course = {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  objectives: string[];
  tags: string[];
  estimatedDurationMinutes: number | null;
};
