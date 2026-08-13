export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string; // ISO string
  createdAt: string;
  completedAt?: string;
  subtasks: Subtask[];
  order: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface PomodoroSession {
  id: string;
  taskId?: string;
  startedAt: string;
  duration: number; // minutes
  type: 'focus' | 'break';
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  targetCount: number;
  currentCount: number;
  unit: string;
  deadline: string;
}

export type ViewType = 'dashboard' | 'board' | 'calendar' | 'goals' | 'analytics' | 'pomodoro';

export interface FilterState {
  projectId: string | null;
  priority: Priority | null;
  status: TaskStatus | null;
  dueDateRange: { start: string; end: string } | null;
  sortBy: 'dueDate' | 'priority' | 'alphabetical' | 'createdAt';
  sortDirection: 'asc' | 'desc';
}
