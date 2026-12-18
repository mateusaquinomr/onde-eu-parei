import api from '@/shared/services/api/api';
import type { Planner, PlannerSession, PlannerSlot } from '../types/planner.types';

export const plannerService = {
    getPlanner: async (): Promise<Planner> => {
        const response = await api.get<Planner>('/planner');
        return response.data;
    },

    savePlanner: async (slots: PlannerSlot[]): Promise<Planner> => {
        const response = await api.put<Planner>('/planner', { slots });
        return response.data;
    },

    getSessions: async (from: string, to: string): Promise<PlannerSession[]> => {
        const response = await api.get<PlannerSession[]>('/planner/sessions', {
            params: { from, to },
        });
        return response.data;
    },

    addMinutes: async (slotId: string, date: string, minutes: number): Promise<PlannerSession> => {
        const response = await api.post<PlannerSession>(
            `/planner/sessions/${slotId}/${date}/minutes`,
            { minutes }
        );
        return response.data;
    },

    setCompleted: async (slotId: string, date: string, completed: boolean): Promise<PlannerSession> => {
        const response = await api.put<PlannerSession>(
            `/planner/sessions/${slotId}/${date}/complete`,
            { completed }
        );
        return response.data;
    },
};
