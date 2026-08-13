import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, Project, PomodoroSession, Goal, FilterState, ViewType, TaskStatus, Priority, Subtask } from '../types';
import { uid } from '../utils/uid';
import { seedData } from './seedData';

interface AppState {
  // Navigation
  currentView: ViewType;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  commandPaletteMode: 'search' | 'add';
  darkMode: boolean;

  // Data
  tasks: Task[];
  projects: Project[];
  pomodoroSessions: PomodoroSession[];
  goals: Goal[];

  // Filter
  filters: FilterState;

  // Task detail
  selectedTaskId: string | null;
  taskDetailOpen: boolean;

  // Pomodoro
  pomodoroActive: boolean;
  pomodoroTimeLeft: number;
  pomodoroType: 'focus' | 'break';
  pomodoroTaskId: string | null;

  // Streak
  streak: number;
  lastCompletionDate: string | null;

  // Actions - Navigation
  setCurrentView: (view: ViewType) => void;
  toggleSidebar: () => void;
  toggleCommandPalette: () => void;
  openCommandPalette: (mode?: 'search' | 'add') => void;
  toggleDarkMode: () => void;

  // Actions - Tasks
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  reorderTasks: (tasks: Task[]) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;

  // Actions - Projects
  addProject: (name: string, color: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Actions - Filter
  setFilter: (updates: Partial<FilterState>) => void;
  clearFilters: () => void;

  // Actions - Task detail
  openTaskDetail: (id: string) => void;
  closeTaskDetail: () => void;

  // Actions - Pomodoro
  startPomodoro: (taskId?: string) => void;
  stopPomodoro: () => void;
  completePomodoro: () => void;
  tickPomodoro: () => void;

  // Actions - Goals
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  incrementGoal: (id: string) => void;

  // Computed
  getFilteredTasks: () => Task[];
  getFocusScore: () => number;
  getStreak: () => number;
  getTodayCompletedCount: () => number;
  getTodayTotalCount: () => number;
  getTodayPomodoroMinutes: () => number;
}

const defaultFilters: FilterState = {
  projectId: null,
  priority: null,
  status: null,
  dueDateRange: null,
  sortBy: 'dueDate',
  sortDirection: 'asc',
};

const today = () => new Date().toISOString().split('T')[0];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentView: 'dashboard',
      sidebarCollapsed: false,
      commandPaletteOpen: false,
      commandPaletteMode: 'search',
      darkMode: false,

      tasks: seedData.tasks,
      projects: seedData.projects,
      pomodoroSessions: seedData.pomodoroSessions,
      goals: seedData.goals,

      filters: defaultFilters,
      selectedTaskId: null,
      taskDetailOpen: false,

      pomodoroActive: false,
      pomodoroTimeLeft: 25 * 60,
      pomodoroType: 'focus',
      pomodoroTaskId: null,

      streak: seedData.streak,
      lastCompletionDate: seedData.lastCompletionDate,

      // Navigation
      setCurrentView: (view) => set({ currentView: view }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen, commandPaletteMode: 'search' })),
      openCommandPalette: (mode = 'search') => set({ commandPaletteOpen: true, commandPaletteMode: mode }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      // Tasks
      addTask: (task) => {
        const newTask: Task = {
          ...task,
          id: uid(),
          createdAt: new Date().toISOString(),
          order: get().tasks.length,
        };
        set((s) => ({ tasks: [...s.tasks, newTask] }));
      },

      updateTask: (id, updates) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      moveTask: (id, status) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;
        const updates: Partial<Task> = { status };
        if (status === 'done' && task.status !== 'done') {
          updates.completedAt = new Date().toISOString();
          // Update streak
          const todayStr = today();
          const state = get();
          if (state.lastCompletionDate !== todayStr) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yStr = yesterday.toISOString().split('T')[0];
            const newStreak = state.lastCompletionDate === yStr ? state.streak + 1 : 1;
            set({ streak: newStreak, lastCompletionDate: todayStr });
          }
        }
        if (status !== 'done') {
          updates.completedAt = undefined;
        }
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
      },

      reorderTasks: (tasks) => set({ tasks }),

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st
                  ),
                }
              : t
          ),
        })),

      addSubtask: (taskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: [...t.subtasks, { id: uid(), title, completed: false }] }
              : t
          ),
        })),

      // Projects
      addProject: (name, color) =>
        set((s) => ({ projects: [...s.projects, { id: uid(), name, color }] })),

      updateProject: (id, updates) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),

      deleteProject: (id) =>
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

      // Filters
      setFilter: (updates) =>
        set((s) => ({ filters: { ...s.filters, ...updates } })),

      clearFilters: () => set({ filters: defaultFilters }),

      // Task detail
      openTaskDetail: (id) => set({ selectedTaskId: id, taskDetailOpen: true }),
      closeTaskDetail: () => set({ taskDetailOpen: false, selectedTaskId: null }),

      // Pomodoro
      startPomodoro: (taskId) =>
        set({
          pomodoroActive: true,
          pomodoroTimeLeft: 25 * 60,
          pomodoroType: 'focus',
          pomodoroTaskId: taskId ?? null,
        }),

      stopPomodoro: () =>
        set({
          pomodoroActive: false,
          pomodoroTimeLeft: 25 * 60,
          pomodoroType: 'focus',
          pomodoroTaskId: null,
        }),

      completePomodoro: () => {
        const state = get();
        const session: PomodoroSession = {
          id: uid(),
          taskId: state.pomodoroTaskId ?? undefined,
          startedAt: new Date(Date.now() - state.pomodoroTimeLeft * 1000).toISOString(),
          duration: state.pomodoroType === 'focus' ? 25 : 5,
          type: state.pomodoroType,
          completed: true,
        };
        const nextType = state.pomodoroType === 'focus' ? 'break' : 'focus';
        set((s) => ({
          pomodoroSessions: [...s.pomodoroSessions, session],
          pomodoroType: nextType,
          pomodoroTimeLeft: nextType === 'focus' ? 25 * 60 : 5 * 60,
          pomodoroActive: false,
        }));
      },

      tickPomodoro: () =>
        set((s) => {
          if (!s.pomodoroActive) return s;
          const next = s.pomodoroTimeLeft - 1;
          if (next <= 0) {
            get().completePomodoro();
            return {};
          }
          return { pomodoroTimeLeft: next };
        }),

      // Goals
      addGoal: (goal) =>
        set((s) => ({ goals: [...s.goals, { ...goal, id: uid() }] })),

      updateGoal: (id, updates) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        })),

      deleteGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      incrementGoal: (id) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === id ? { ...g, currentCount: Math.min(g.currentCount + 1, g.targetCount) } : g
          ),
        })),

      // Computed
      getFilteredTasks: () => {
        const { tasks, filters } = get();
        let filtered = [...tasks];

        if (filters.projectId) filtered = filtered.filter((t) => t.projectId === filters.projectId);
        if (filters.priority) filtered = filtered.filter((t) => t.priority === filters.priority);
        if (filters.status) filtered = filtered.filter((t) => t.status === filters.status);
        if (filters.dueDateRange) {
          filtered = filtered.filter(
            (t) => t.dueDate >= filters.dueDateRange!.start && t.dueDate <= filters.dueDateRange!.end
          );
        }

        const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
        filtered.sort((a, b) => {
          const dir = filters.sortDirection === 'asc' ? 1 : -1;
          switch (filters.sortBy) {
            case 'dueDate':
              return (a.dueDate.localeCompare(b.dueDate)) * dir;
            case 'priority':
              return (priorityOrder[a.priority] - priorityOrder[b.priority]) * dir;
            case 'alphabetical':
              return a.title.localeCompare(b.title) * dir;
            case 'createdAt':
              return a.createdAt.localeCompare(b.createdAt) * dir;
            default:
              return 0;
          }
        });

        return filtered;
      },

      getFocusScore: () => {
        const state = get();
        const todayStr = today();

        // Task completion rate (40%)
        const todayTasks = state.tasks.filter((t) => t.dueDate <= todayStr);
        const completedToday = todayTasks.filter((t) => t.status === 'done').length;
        const taskScore = todayTasks.length > 0 ? (completedToday / todayTasks.length) * 100 : 50;

        // Streak (30%) — capped at 7 days
        const streakScore = Math.min(state.streak / 7, 1) * 100;

        // Pomodoro minutes (30%) — target 120 min
        const todaySessions = state.pomodoroSessions.filter(
          (s) => s.startedAt.startsWith(todayStr) && s.type === 'focus' && s.completed
        );
        const totalMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);
        const pomodoroScore = Math.min(totalMinutes / 120, 1) * 100;

        return Math.round(taskScore * 0.4 + streakScore * 0.3 + pomodoroScore * 0.3);
      },

      getStreak: () => get().streak,

      getTodayCompletedCount: () => {
        const todayStr = today();
        return get().tasks.filter(
          (t) => t.status === 'done' && t.completedAt?.startsWith(todayStr)
        ).length;
      },

      getTodayTotalCount: () => {
        const todayStr = today();
        return get().tasks.filter((t) => t.dueDate <= todayStr && t.status !== 'done').length +
          get().getTodayCompletedCount();
      },

      getTodayPomodoroMinutes: () => {
        const todayStr = today();
        return get()
          .pomodoroSessions.filter(
            (s) => s.startedAt.startsWith(todayStr) && s.type === 'focus' && s.completed
          )
          .reduce((sum, s) => sum + s.duration, 0);
      },
    }),
    {
      name: 'flow-storage',
      version: 1,
    }
  )
);
