import { useCallback, useEffect, useMemo, useState } from 'react';
import { STUDY_DAY_EVENT, getLocalDateKey } from '@/shared/utils/studyDay';
import { studyDayService } from '../services/studyDayService';
import type { StudyDay, StudyWeekDay } from '../types/study-day.types';

const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const addDays = (key: string, amount: number): string => {
    const [year, month, day] = key.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + amount);
    return getLocalDateKey(date);
};

const getWeekStart = (key: string): string => {
    const [year, month, day] = key.split('-').map(Number);
    const weekday = new Date(year, month - 1, day).getDay();
    return addDays(key, -((weekday + 6) % 7));
};

const hasActivity = (day: StudyDay): boolean =>
    day.minutes > 0 || day.contentsCompleted > 0 || day.reviewsDone > 0 || day.manualChecks > 0;

export function useStudyWeek() {
    const [records, setRecords] = useState<StudyDay[]>([]);
    const [loading, setLoading] = useState(true);
    const [todayKey, setTodayKey] = useState(() => getLocalDateKey());

    const weekStart = getWeekStart(todayKey);
    const weekEnd = addDays(weekStart, 6);

    const load = useCallback(async () => {
        try {
            const data = await studyDayService.getRange(weekStart, weekEnd);
            setRecords(data);
        } catch (error) {
            console.error('Erro ao carregar dias de estudo:', error);
        } finally {
            setLoading(false);
        }
    }, [weekStart, weekEnd]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        let timeout: number | undefined;

        const handleUpdate = () => {
            window.clearTimeout(timeout);
            timeout = window.setTimeout(load, 800);
        };

        window.addEventListener(STUDY_DAY_EVENT, handleUpdate);
        return () => {
            window.removeEventListener(STUDY_DAY_EVENT, handleUpdate);
            window.clearTimeout(timeout);
        };
    }, [load]);

    useEffect(() => {
        const interval = window.setInterval(() => setTodayKey(getLocalDateKey()), 60000);
        return () => window.clearInterval(interval);
    }, []);

    const days: StudyWeekDay[] = useMemo(() => {
        const studiedDates = new Set(records.filter(hasActivity).map(record => record.date));

        return WEEKDAY_LABELS.map((label, index) => {
            const date = addDays(weekStart, index);
            return {
                date,
                label,
                studied: studiedDates.has(date),
                isToday: date === todayKey,
                isFuture: date > todayKey,
            };
        });
    }, [records, weekStart, todayKey]);

    return {
        days,
        studiedCount: days.filter(day => day.studied).length,
        loading,
    };
}
