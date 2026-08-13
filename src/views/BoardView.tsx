import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import type { TaskStatus, Priority } from '../types';
import {
  DndContext, closestCorners, DragOverlay,
  useSensor, useSensors, PointerSensor, DragStartEvent, DragEndEvent, DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import { format, parseISO } from 'date-fns';
import { GripVertical, Plus, Filter, SortAsc, X } from 'lucide-react';

const columns: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'var(--text-tertiary)' },
  { id: 'in-progress', label: 'In Progress', color: 'var(--priority-medium)' },
  { id: 'done', label: 'Done', color: 'var(--success)' },
];

function SortableTaskCard({ task, projectColor, projectName, onOpen }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityBadge: Record<Priority, { cls: string; label: string }> = {
    low: { cls: 'badge-low', label: 'Low' },
    medium: { cls: 'badge-medium', label: 'Med' },
    high: { cls: 'badge-high', label: 'High' },
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        onClick={() => onOpen(task.id)}
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '12px',
          cursor: 'pointer',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          display: 'flex', gap: '10px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent)';
          e.currentTarget.style.boxShadow = '0 2px 8px var(--shadow)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <div {...attributes} {...listeners} style={{ cursor: 'grab', color: 'var(--text-tertiary)', paddingTop: '2px' }}>
          <GripVertical size={14} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)',
            marginBottom: '6px',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            opacity: task.status === 'done' ? 0.6 : 1,
          }}>
            {task.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: projectColor }} />
              <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{projectName}</span>
            </div>
            <span className={`badge ${priorityBadge[task.priority as Priority].cls}`}>
              {priorityBadge[task.priority as Priority].label}
            </span>
            {task.dueDate && (
              <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                {format(parseISO(task.dueDate), 'MMM d')}
              </span>
            )}
            {task.subtasks.length > 0 && (
              <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                {task.subtasks.filter((s: any) => s.completed).length}/{task.subtasks.length}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DroppableColumn({ column, tasks, onOpen }: any) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const projects = useStore((s) => s.projects);
  const getProjectColor = (pid: string) => projects.find((p) => p.id === pid)?.color ?? 'var(--text-tertiary)';
  const getProjectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'No project';

  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1, minWidth: '280px',
        background: isOver ? 'var(--accent-soft)' : 'var(--bg-secondary)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px',
        display: 'flex', flexDirection: 'column', gap: '10px',
        transition: 'background 0.2s ease',
        border: '1px solid var(--border)',
        maxHeight: 'calc(100vh - 160px)',
        overflow: 'auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: column.color }} />
        <h3 style={{
          fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)',
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          {column.label}
        </h3>
        <span style={{
          fontSize: '12px', color: 'var(--text-tertiary)',
          background: 'var(--bg-tertiary)', borderRadius: '999px',
          padding: '0 8px', fontWeight: 600,
        }}>
          {tasks.length}
        </span>
      </div>
      <SortableContext items={tasks.map((t: any) => t.id)} strategy={verticalListSortingStrategy}>
        {tasks.map((task: any) => (
          <SortableTaskCard
            key={task.id}
            task={task}
            projectColor={getProjectColor(task.projectId)}
            projectName={getProjectName(task.projectId)}
            onOpen={onOpen}
          />
        ))}
      </SortableContext>
      {tasks.length === 0 && (
        <div style={{
          padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)',
          fontSize: '13px', borderRadius: 'var(--radius-md)',
          border: '2px dashed var(--border)',
        }}>
          Drop tasks here
        </div>
      )}
    </div>
  );
}

export default function BoardView() {
  const { tasks, filters, setFilter, clearFilters, projects, openTaskDetail, moveTask, reorderTasks, openCommandPalette } = useStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const getFilteredTasks = useStore((s) => s.getFilteredTasks);
  
  const filtered = useMemo(() => getFilteredTasks(), [tasks, filters, getFilteredTasks]);

  const columnTasks = useMemo(() => ({
    'todo': filtered.filter((t) => t.status === 'todo'),
    'in-progress': filtered.filter((t) => t.status === 'in-progress'),
    'done': filtered.filter((t) => t.status === 'done'),
  }), [filtered]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const overId = over.id as string;
    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // Check if dropping on a column
    const targetColumn = columns.find((c) => c.id === overId);
    if (targetColumn && activeTask.status !== targetColumn.id) {
      moveTask(activeTask.id, targetColumn.id);
    }

    // Check if dropping on another task
    const overTask = tasks.find((t) => t.id === overId);
    if (overTask && activeTask.status !== overTask.status) {
      moveTask(activeTask.id, overTask.status);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
  };

  const hasActiveFilters = filters.projectId || filters.priority || filters.status;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '1400px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 className="text-h1" style={{ color: 'var(--text-primary)' }}>Board</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}
          >
            <Filter size={14} /> Filters
            {hasActiveFilters && (
              <div style={{
                width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)',
                position: 'absolute', top: 4, right: 4,
              }} />
            )}
          </button>
          <button onClick={() => openCommandPalette('add')} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={14} /> Add task
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          style={{
            display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center',
          }}
        >
          <select
            value={filters.projectId ?? ''}
            onChange={(e) => setFilter({ projectId: e.target.value || null })}
            style={{
              padding: '6px 12px', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', background: 'var(--bg-secondary)',
              color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
            }}
          >
            <option value="">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filters.priority ?? ''}
            onChange={(e) => setFilter({ priority: (e.target.value || null) as any })}
            style={{
              padding: '6px 12px', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', background: 'var(--bg-secondary)',
              color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
            }}
          >
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilter({ sortBy: e.target.value as any })}
            style={{
              padding: '6px 12px', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', background: 'var(--bg-secondary)',
              color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
            }}
          >
            <option value="dueDate">Sort by due date</option>
            <option value="priority">Sort by priority</option>
            <option value="alphabetical">Sort alphabetically</option>
            <option value="createdAt">Sort by created</option>
          </select>
          {hasActiveFilters && (
            <button onClick={clearFilters} style={{
              background: 'none', border: 'none', color: 'var(--priority-high)',
              cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              <X size={14} /> Clear
            </button>
          )}
        </motion.div>
      )}

      {/* Active filter chips */}
      {hasActiveFilters && !showFilters && (
        <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {filters.projectId && (
            <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              {projects.find((p) => p.id === filters.projectId)?.name}
              <button onClick={() => setFilter({ projectId: null })} style={{
                background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', padding: 0,
              }}>
                <X size={12} />
              </button>
            </span>
          )}
          {filters.priority && (
            <span className={`badge badge-${filters.priority}`}>
              {filters.priority}
              <button onClick={() => setFilter({ priority: null })} style={{
                background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0,
              }}>
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Kanban columns */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px' }}>
          {columns.map((col) => (
            <DroppableColumn
              key={col.id}
              column={col}
              tasks={columnTasks[col.id]}
              onOpen={openTaskDetail}
            />
          ))}
        </div>
      </DndContext>
    </motion.div>
  );
}
