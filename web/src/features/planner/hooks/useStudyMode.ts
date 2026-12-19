import { useState, useCallback } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { userService } from '@/features/user/services/user.service';
import type { StudyMode } from '@/features/user/types/user.types';

export function useStudyMode() {
    const { user, updateAuthUser } = useAuth();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const mode: StudyMode = user?.studyMode ?? 'cycle';

    const setMode = useCallback(async (next: StudyMode) => {
        if (!user || next === mode) return;

        setSaving(true);
        setError(null);

        try {
            const updated = await userService.updateProfile({ studyMode: next });
            updateAuthUser({ ...user, studyMode: updated.studyMode ?? next });
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Erro ao trocar o modo de estudo');
        } finally {
            setSaving(false);
        }
    }, [user, mode, updateAuthUser]);

    return { mode, setMode, saving, error };
}
