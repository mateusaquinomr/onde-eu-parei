import { useState, useEffect, useCallback } from 'react';
import type { Task, CreateTaskDTO, UpdateTaskDTO } from '../types/task.types';
import { tasksService } from '../services/tasksService';

export const TASKS_RECENT_DAYS = 7;
const OLDER_PAGE_SIZE = 20;

const mergeTasks = (current: Task[], incoming: Task[]): Task[] => {
    const byId = new Map<string, Task>();
    current.forEach(task => byId.set(task.id, task));
    incoming.forEach(task => byId.set(task.id, task));
    return [...byId.values()];
};

export function useTasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [hasMoreOlder, setHasMoreOlder] = useState(true);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const [olderLoaded, setOlderLoaded] = useState(false);

    const loadTasks = useCallback(async () => {
        try {
            setLoading(true);
            const data = await tasksService.getRecent(TASKS_RECENT_DAYS);
            setTasks(data);
            setHasMoreOlder(true);
            setOlderLoaded(false);
        } catch (err) {
            setError(err as Error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    const loadOlderCompleted = async () => {
        if (loadingOlder || !hasMoreOlder) return;

        const completedDates = tasks
            .filter(task => task.completed && task.completedAt)
            .map(task => new Date(task.completedAt as string).getTime());

        const boundary = completedDates.length > 0
            ? Math.min(...completedDates)
            : Date.now() - TASKS_RECENT_DAYS * 24 * 60 * 60 * 1000;

        try {
            setLoadingOlder(true);
            const older = await tasksService.getCompletedBefore(
                new Date(boundary).toISOString(),
                OLDER_PAGE_SIZE
            );
            const known = new Set(tasks.map(task => task.id));
            const added = older.filter(task => !known.has(task.id));

            setTasks(prev => mergeTasks(prev, older));
            setOlderLoaded(true);
            setHasMoreOlder(older.length >= OLDER_PAGE_SIZE && added.length > 0);
        } catch (err) {
            setError(err as Error);
        } finally {
            setLoadingOlder(false);
        }
    };

    const createTask = async (data: CreateTaskDTO) => {
        try {
            const newTask = await tasksService.create(data);
            setTasks(prev => [newTask, ...prev]);
            return newTask;
        } catch (err) {
            setError(err as Error);
            throw err;
        }
    };

    const updateTask = async (id: string, data: UpdateTaskDTO) => {
        try {
            const updated = await tasksService.update(id, data);
            setTasks(prev => prev.map(t => (t.id === id ? updated : t)));
            return updated;
        } catch (err) {
            setError(err as Error);
            throw err;
        }
    };

    const toggleTask = async (id: string) => {
        const task = tasks.find(t => t.id === id);
        if (!task) return;
        return updateTask(id, { completed: !task.completed });
    };

    const deleteTask = async (id: string) => {
        try {
            await tasksService.delete(id);
            setTasks(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            setError(err as Error);
            throw err;
        }
    };

    return {
        tasks,
        loading,
        error,
        hasMoreOlder,
        loadingOlder,
        olderLoaded,
        loadOlderCompleted,
        createTask,
        updateTask,
        toggleTask,
        deleteTask,
        refresh: loadTasks
    };
}
