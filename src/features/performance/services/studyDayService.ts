import api from '@/shared/services/api/api';
import { getLocalDateKey, notifyStudyDayUpdated } from '@/shared/utils/studyDay';
import type { StudyDay } from '../types/study-day.types';

export const studyDayService = {
    async getRange(from: string, to: string): Promise<StudyDay[]> {
        const response = await api.get<StudyDay[]>('/performance/days', { params: { from, to } });
        return response.data;
    },

    async registerManualCheck(): Promise<void> {
        await api.post('/performance/days/manual', { date: getLocalDateKey() });
        notifyStudyDayUpdated();
    },
};
