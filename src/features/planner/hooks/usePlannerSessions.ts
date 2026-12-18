import { useState, useEffect, useCallback } from 'react';
import { plannerService } from '../services/plannerService';
import type { PlannerSession } from '../types/planner.types';

export function usePlannerSessions(date: string) {
    const [sessions, setSessions] = useState<PlannerSession[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        const load = async () => {
            try {
                const data = await plannerService.getSessions(date, date);
                if (!cancelled) setSessions(data);
            } catch (err) {
                console.error('Erro ao carregar sessões:', err);
                if (!cancelled) setSessions([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [date]);

    const upsert = useCallback((session: PlannerSession) => {
        setSessions(prev => {
            const exists = prev.some(item => item.slotId === session.slotId && item.date === session.date);
            if (!exists) return [...prev, session];
            return prev.map(item =>
                item.slotId === session.slotId && item.date === session.date ? session : item
            );
        });
    }, []);

    const addMinutes = useCallback(async (slotId: string, minutes: number) => {
        const session = await plannerService.addMinutes(slotId, date, minutes);
        upsert(session);
        return session;
    }, [date, upsert]);

    const setCompleted = useCallback(async (slotId: string, completed: boolean) => {
        const session = await plannerService.setCompleted(slotId, date, completed);
        upsert(session);
        return session;
    }, [date, upsert]);

    const bySlot: Record<string, PlannerSession> = {};
    sessions.forEach(session => {
        if (session.date === date) bySlot[session.slotId] = session;
    });

    return { bySlot, loading, addMinutes, setCompleted };
}
