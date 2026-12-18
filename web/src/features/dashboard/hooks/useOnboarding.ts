import { useCallback, useEffect, useState } from 'react';
import { userService } from '@/features/user/services/user.service';
import type { OnboardingChanges, OnboardingState } from '@/features/user/types/user.types';

const EMPTY: OnboardingState = { completedAt: null, dismissedAt: null };

export function useOnboarding() {
    const [state, setState] = useState<OnboardingState>(EMPTY);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        userService.getOnboarding()
            .then(saved => {
                if (!cancelled) setState(saved);
            })
            .catch(error => {
                console.error('Erro ao carregar onboarding:', error);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const apply = useCallback(async (changes: OnboardingChanges) => {
        const now = new Date().toISOString();

        setState(prev => ({
            completedAt: changes.completed === undefined
                ? prev.completedAt
                : (changes.completed ? now : null),
            dismissedAt: changes.dismissed === undefined
                ? prev.dismissedAt
                : (changes.dismissed ? now : null)
        }));

        try {
            const saved = await userService.updateOnboarding(changes);
            setState(saved);
        } catch (error) {
            console.error('Erro ao salvar onboarding:', error);
        }
    }, []);

    const dismiss = useCallback(() => apply({ dismissed: true }), [apply]);
    const complete = useCallback(() => apply({ completed: true }), [apply]);
    const reopen = useCallback(() => apply({ completed: false, dismissed: false }), [apply]);

    return { state, loading, dismiss, complete, reopen };
}

interface OnboardingGateParams {
    hasTopics: boolean;
    hasSchedule: boolean;
    dataLoading: boolean;
}

export function useOnboardingGate({ hasTopics, hasSchedule, dataLoading }: OnboardingGateParams) {
    const { state, loading, dismiss, complete, reopen } = useOnboarding();
    const [sawSetup, setSawSetup] = useState(false);

    const ready = !loading && !dataLoading;
    const setupIncomplete = !hasTopics || !hasSchedule;
    const active = ready && !state.completedAt && !state.dismissedAt;

    const showSetup = active && setupIncomplete;
    const showReady = active && !setupIncomplete && sawSetup;
    const showReminder = ready && setupIncomplete && !showSetup;

    useEffect(() => {
        if (showSetup) setSawSetup(true);
    }, [showSetup]);

    return { loading, showSetup, showReady, showReminder, dismiss, complete, reopen };
}
