import { useState, useEffect } from 'react';
import { plannerService } from '../services/plannerService';
import type { PlannerSession } from '../types/planner.types';

export function usePlannerRange(from: string, to: string) {
    const [sessions, setSessions] = useState<PlannerSession[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        const load = async () => {
            try {
                const data = await plannerService.getSessions(from, to);
                if (!cancelled) setSessions(data);
            } catch (err) {
                console.error('Erro ao carregar sessões da semana:', err);
                if (!cancelled) setSessions([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [from, to]);

    return { sessions, loading };
}
