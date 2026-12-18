import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import { useTopics } from '@/features/topics/hooks/useTopics';
import { usePlanner } from '../../hooks/usePlanner';
import { usePlannerRange } from '../../hooks/usePlannerRange';
import { PlannerProgressCard } from '../../components/PlannerProgressCard/PlannerProgressCard';
import { PlannerConfigCard } from '../../components/PlannerConfigCard/PlannerConfigCard';
import { PlannerWeekPanel } from '../../components/PlannerWeekPanel/PlannerWeekPanel';
import { PlannerSetup } from '../../components/PlannerSetup/PlannerSetup';
import { PlannerSetupModal } from '../../components/PlannerSetupModal/PlannerSetupModal';
import { StudyModeMenu } from '../../components/StudyModeMenu/StudyModeMenu';
import { addDays, buildWeekDays, startOfWeek, toDateKey } from '../../utils/plannerUtils';
import styles from './PlannerPage.module.css';

export function PlannerPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { topics, loading: topicsLoading } = useTopics();
    const { planner, slots, loading: plannerLoading, saving, error, save } = usePlanner();

    const [now, setNow] = useState(() => new Date());
    const [weekOffset, setWeekOffset] = useState(0);
    const [isSetupOpen, setIsSetupOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(() => Boolean((location.state as { editSchedule?: boolean } | null)?.editSchedule));
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    useEffect(() => {
        if ((location.state as { editSchedule?: boolean } | null)?.editSchedule) {
            navigate(location.pathname, { replace: true, state: null });
        }
    }, [location.state, location.pathname, navigate]);

    const handleExitEdit = useCallback(() => {
        setIsEditing(false);
        setHasUnsavedChanges(false);
    }, []);

    const handleSaveSchedule = useCallback(async (nextSlots: Parameters<typeof save>[0]) => {
        await save(nextSlots);
        setIsEditing(false);
        setHasUnsavedChanges(false);
    }, [save]);

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 60000);
        return () => window.clearInterval(interval);
    }, []);

    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const currentWeekStart = startOfWeek(todayKey);
    const weekStart = addDays(currentWeekStart, weekOffset * 7);
    const weekEnd = addDays(weekStart, 6);

    const { sessions, loading: sessionsLoading } = usePlannerRange(weekStart, weekEnd);

    const days = useMemo(
        () => buildWeekDays(slots, sessions, weekStart, todayKey, nowMinutes),
        [slots, sessions, weekStart, todayKey, nowMinutes]
    );

    if (topicsLoading || plannerLoading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Carregando...</div>
            </div>
        );
    }

    const hasSlots = slots.length > 0;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <Text as="h1" variant="pageTitle">
                    Cronograma Semanal
                </Text>
                <StudyModeMenu />
            </div>

            {error && !hasSlots && (
                <div className={styles.errorBox}>{error}</div>
            )}

            <div className={styles.twoColumnLayout}>
                {hasSlots && (
                    <div className={styles.leftColumn}>
                        <PlannerProgressCard weekStart={weekStart} days={days} />
                        <PlannerConfigCard
                            slots={slots}
                            topics={topics}
                            updatedAt={planner?.updatedAt ?? null}
                        />
                    </div>
                )}

                <div className={styles.rightColumn}>
                    {hasSlots ? (
                        <PlannerWeekPanel
                            weekStart={weekStart}
                            todayKey={todayKey}
                            isCurrentWeek={weekOffset === 0}
                            days={days}
                            topics={topics}
                            loading={sessionsLoading}
                            onPrevWeek={() => setWeekOffset(offset => offset - 1)}
                            onNextWeek={() => setWeekOffset(offset => offset + 1)}
                            onCurrentWeek={() => setWeekOffset(0)}
                            canGoNext={weekOffset < 0}
                            isEditing={isEditing}
                            hasUnsavedChanges={hasUnsavedChanges}
                            onEdit={() => setIsEditing(true)}
                            onExitEdit={handleExitEdit}
                            editor={
                                <PlannerSetup
                                    topics={topics}
                                    initialSlots={slots}
                                    saving={saving}
                                    onSave={handleSaveSchedule}
                                    onDirtyChange={setHasUnsavedChanges}
                                />
                            }
                        />
                    ) : (
                        <div className={styles.emptyWidget}>
                            <div className={styles.emptyContent}>
                                <span className={`${styles.emptyIcon} material-icons`}>calendar_month</span>
                                <Text variant="body">
                                    {topics.length === 0
                                        ? 'Adicione tópicos para montar seu cronograma'
                                        : 'Nenhum cronograma ativo'}
                                </Text>
                                {topics.length === 0 ? (
                                    <Button variant="primary" onClick={() => navigate('/topics')}>
                                        Adicionar tópicos
                                    </Button>
                                ) : (
                                    <Button variant="primary" onClick={() => setIsSetupOpen(true)}>
                                        Criar Primeiro Cronograma
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <PlannerSetupModal
                isOpen={isSetupOpen}
                onClose={() => setIsSetupOpen(false)}
                topics={topics}
                initialSlots={slots}
                saving={saving}
                onSave={save}
            />
        </div>
    );
}
