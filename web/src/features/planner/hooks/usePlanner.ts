import { useState, useEffect, useCallback } from 'react';
import { plannerService } from '../services/plannerService';
import type { Planner, PlannerSlot } from '../types/planner.types';

export function usePlanner() {
    const [planner, setPlanner] = useState<Planner | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const data = await plannerService.getPlanner();
                if (!cancelled) setPlanner(data);
            } catch (err) {
                console.error('Erro ao carregar cronograma:', err);
                if (!cancelled) setError('Não foi possível carregar o cronograma');
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    const save = useCallback(async (slots: PlannerSlot[]) => {
        setSaving(true);
        setError(null);

        try {
            const saved = await plannerService.savePlanner(slots);
            setPlanner(saved);
            return saved;
        } catch (err: any) {
            const message = err?.response?.data?.message || 'Erro ao salvar cronograma';
            setError(message);
            throw err;
        } finally {
            setSaving(false);
        }
    }, []);

    return {
        planner,
        slots: planner?.slots ?? [],
        loading,
        saving,
        error,
        save,
    };
}
