import type { Task, Project, PomodoroSession, Goal } from '../types';

const d = (daysOffset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const dISO = (daysOffset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString();
};

const projects: Project[] = [
  { id: 'proj-1', name: 'Flow App', color: '#3F3CBB' },
  { id: 'proj-2', name: 'Client Website', color: '#C7573D' },
  { id: 'proj-3', name: 'Personal', color: '#7C9A72' },
  { id: 'proj-4', name: 'Research', color: '#C8973E' },
];

const tasks: Task[] = [
  {
    id: 'task-1',
    title: 'Design dashboard layout with Focus Score gauge',
    description: 'Create wireframes for the main dashboard view, including the signature Focus Score ring element and weekly sparkline chart.',
    projectId: 'proj-1',
    priority: 'high',
    status: 'done',
    dueDate: d(-1),
    createdAt: dISO(-5),
    completedAt: dISO(0),
    subtasks: [
      { id: 'st-1', title: 'Sketch layout grid', completed: true },
      { id: 'st-2', title: 'Design Focus Score ring', completed: true },
      { id: 'st-3', title: 'Pick color tokens', completed: true },
    ],
    order: 0,
  },
  {
    id: 'task-2',
    title: 'Implement Zustand store with persistence',
    description: 'Set up the global state management with Zustand and localStorage persistence middleware. Include task CRUD, filters, and Pomodoro state.',
    projectId: 'proj-1',
    priority: 'high',
    status: 'done',
    dueDate: d(0),
    createdAt: dISO(-4),
    completedAt: dISO(0),
    subtasks: [
      { id: 'st-4', title: 'Define TypeScript interfaces', completed: true },
      { id: 'st-5', title: 'Create store with persist', completed: true },
      { id: 'st-6', title: 'Add seed data', completed: true },
    ],
    order: 1,
  },
  {
    id: 'task-3',
    title: 'Build Kanban board with drag-and-drop',
    description: 'Implement a three-column Kanban board (To Do, In Progress, Done) using @dnd-kit. Tasks should be draggable between columns and reorderable within columns.',
    projectId: 'proj-1',
    priority: 'high',
    status: 'in-progress',
    dueDate: d(1),
    createdAt: dISO(-3),
    subtasks: [
      { id: 'st-7', title: 'Set up DnD context', completed: true },
      { id: 'st-8', title: 'Create draggable task cards', completed: false },
      { id: 'st-9', title: 'Handle cross-column moves', completed: false },
    ],
    order: 2,
  },
  {
    id: 'task-4',
    title: 'Finalize client homepage hero section',
    description: 'Complete the hero section with responsive typography, background gradient, and CTA buttons. Test on mobile viewports.',
    projectId: 'proj-2',
    priority: 'medium',
    status: 'in-progress',
    dueDate: d(2),
    createdAt: dISO(-6),
    subtasks: [
      { id: 'st-10', title: 'Mobile responsive layout', completed: true },
      { id: 'st-11', title: 'Add gradient background', completed: false },
    ],
    order: 3,
  },
  {
    id: 'task-5',
    title: 'Write analytics chart components',
    description: 'Build Recharts-based components for completion rate, project distribution donut, and priority breakdown. Wire up to store data.',
    projectId: 'proj-1',
    priority: 'medium',
    status: 'todo',
    dueDate: d(3),
    createdAt: dISO(-2),
    subtasks: [
      { id: 'st-12', title: 'Completion rate line chart', completed: false },
      { id: 'st-13', title: 'Project distribution donut', completed: false },
      { id: 'st-14', title: 'Priority bar chart', completed: false },
    ],
    order: 4,
  },
  {
    id: 'task-6',
    title: 'Review competitor portfolio sites',
    description: 'Analyze 5 developer portfolio sites for design patterns, layout inspiration, and feature ideas. Document findings.',
    projectId: 'proj-4',
    priority: 'low',
    status: 'done',
    dueDate: d(-2),
    createdAt: dISO(-7),
    completedAt: dISO(-1),
    subtasks: [],
    order: 5,
  },
  {
    id: 'task-7',
    title: 'Set up Pomodoro timer with notifications',
    description: 'Build a circular countdown timer (25/5 cycle) with browser notifications on completion. Log sessions to feed Focus Score.',
    projectId: 'proj-1',
    priority: 'medium',
    status: 'todo',
    dueDate: d(4),
    createdAt: dISO(-1),
    subtasks: [
      { id: 'st-15', title: 'Circular timer UI', completed: false },
      { id: 'st-16', title: 'Browser notification API', completed: false },
      { id: 'st-17', title: 'Session logging', completed: false },
    ],
    order: 6,
  },
  {
    id: 'task-8',
    title: 'Buy groceries for the week',
    description: 'Weekly grocery run — vegetables, protein, snacks, coffee.',
    projectId: 'proj-3',
    priority: 'low',
    status: 'todo',
    dueDate: d(1),
    createdAt: dISO(-1),
    subtasks: [
      { id: 'st-18', title: 'Make shopping list', completed: true },
      { id: 'st-19', title: 'Go to store', completed: false },
    ],
    order: 7,
  },
  {
    id: 'task-9',
    title: 'Client feedback integration — contact form',
    description: 'Integrate the client feedback on the contact form: add field validation, success state, and loading spinner.',
    projectId: 'proj-2',
    priority: 'high',
    status: 'todo',
    dueDate: d(2),
    createdAt: dISO(-3),
    subtasks: [],
    order: 8,
  },
  {
    id: 'task-10',
    title: 'Read "Atomic Habits" chapters 5–8',
    description: 'Continue reading and take notes on the habit stacking and environment design chapters.',
    projectId: 'proj-3',
    priority: 'low',
    status: 'in-progress',
    dueDate: d(5),
    createdAt: dISO(-4),
    subtasks: [
      { id: 'st-20', title: 'Chapter 5', completed: true },
      { id: 'st-21', title: 'Chapter 6', completed: true },
      { id: 'st-22', title: 'Chapter 7', completed: false },
      { id: 'st-23', title: 'Chapter 8', completed: false },
    ],
    order: 9,
  },
  {
    id: 'task-11',
    title: 'Deploy app to Vercel and test live link',
    description: 'Push to GitHub, connect to Vercel, deploy, and verify in incognito. Write README with setup instructions.',
    projectId: 'proj-1',
    priority: 'high',
    status: 'todo',
    dueDate: d(6),
    createdAt: dISO(0),
    subtasks: [
      { id: 'st-24', title: 'Push to GitHub', completed: false },
      { id: 'st-25', title: 'Connect Vercel', completed: false },
      { id: 'st-26', title: 'Write README', completed: false },
      { id: 'st-27', title: 'Test in incognito', completed: false },
    ],
    order: 10,
  },
  {
    id: 'task-12',
    title: 'Research React 19 Server Components patterns',
    description: 'Read the official docs and watch the React Conf talk on RSC. Take notes on migration strategy.',
    projectId: 'proj-4',
    priority: 'medium',
    status: 'todo',
    dueDate: d(7),
    createdAt: dISO(0),
    subtasks: [],
    order: 11,
  },
];

const pomodoroSessions: PomodoroSession[] = [
  { id: 'pom-1', taskId: 'task-1', startedAt: dISO(-2), duration: 25, type: 'focus', completed: true },
  { id: 'pom-2', taskId: 'task-1', startedAt: dISO(-2), duration: 5, type: 'break', completed: true },
  { id: 'pom-3', taskId: 'task-2', startedAt: dISO(-1), duration: 25, type: 'focus', completed: true },
  { id: 'pom-4', taskId: 'task-2', startedAt: dISO(-1), duration: 25, type: 'focus', completed: true },
  { id: 'pom-5', taskId: 'task-3', startedAt: dISO(0), duration: 25, type: 'focus', completed: true },
  { id: 'pom-6', taskId: 'task-4', startedAt: dISO(0), duration: 25, type: 'focus', completed: true },
];

const goals: Goal[] = [
  { id: 'goal-1', title: 'Complete Flow MVP', targetCount: 10, currentCount: 4, unit: 'features', deadline: d(7) },
  { id: 'goal-2', title: 'Read 4 books this month', targetCount: 4, currentCount: 1, unit: 'books', deadline: d(18) },
  { id: 'goal-3', title: 'Exercise 5 days/week', targetCount: 20, currentCount: 12, unit: 'sessions', deadline: d(14) },
  { id: 'goal-4', title: 'Ship client website', targetCount: 8, currentCount: 5, unit: 'pages', deadline: d(10) },
];

export const seedData = {
  tasks,
  projects,
  pomodoroSessions,
  goals,
  streak: 4,
  lastCompletionDate: d(0),
};
