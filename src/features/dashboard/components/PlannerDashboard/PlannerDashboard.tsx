import { useState, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudyWidget } from '@/features/study/components/study-widget/StudyWidget';
import { studyTimerService } from '@/features/study/services/studyTimerService';
import { parseNotes, useTopicStudyActions } from '@/features/study/hooks/useTopicStudyActions';
import { TasksWidget } from '@/features/tasks/components/tasks-widget/TasksWidget';
import { ReviewWidget } from '@/features/reviews/components/review-widget/ReviewWidget';
import { PlannerDayWidget } from '@/features/planner/components/PlannerDayWidget/PlannerDayWidget';
import { usePlanner } from '@/features/planner/hooks/usePlanner';
import { PlannerSetupModal } from '@/features/planner/components/PlannerSetupModal/PlannerSetupModal';
import { usePlannerSessions } from '@/features/planner/hooks/usePlannerSessions';
import { addDays, buildDaySlots, pickDefaultSlot, toDateKey } from '@/features/planner/utils/plannerUtils';
import { useTopics } from '@/features/topics/hooks/useTopics';
import { NewEditalFlow } from '@/features/editais/components/new-edital/NewEditalFlow';
import { Widget } from '../Widget/Widget';
import { GettingStarted } from '../GettingStarted/GettingStarted';
import { useOnboardingGate } from '../../hooks/useOnboarding';
import { SetupReminderBanner } from '../SetupReminderBanner/SetupReminderBanner';
import { StudyStreakWeek } from '@/features/performance/components/StudyStreakWeek/StudyStreakWeek';
import { studyDayService } from '@/features/performance/services/studyDayService';
import styles from '../../pages/DashboardPage.module.css';

interface PlannerDashboardProps {
    banner?: ReactNode;
}

export const PlannerDashboard = ({ banner }: PlannerDashboardProps) => {
    const navigate = useNavigate();
    const { topics, loading: topicsLoading, updateTopic, addStudyMinutes, refresh: refreshTopics } = useTopics();
    const { slots, loading: plannerLoading, saving: plannerSaving, save: savePlanner } = usePlanner();
    const actions = useTopicStudyActions(topics, updateTopic, addStudyMinutes);

    const [now, setNow] = useState(() => new Date());
    const [dayOffset, setDayOffset] = useState(0);
    const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>();
    const [isEditalFlowOpen, setIsEditalFlowOpen] = useState(false);
    const [isSetupOpen, setIsSetupOpen] = useState(false);
    const isProcessingMinute = useRef(false);

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 30000);
        return () => window.clearInterval(interval);
    }, []);

    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const selectedDate = addDays(todayKey, dayOffset);
    const isToday = dayOffset === 0;

    const sessions = usePlannerSessions(selectedDate);

    const daySlots = useMemo(
        () => buildDaySlots(slots, sessions.bySlot, selectedDate, todayKey, nowMinutes),
        [slots, sessions.bySlot, selectedDate, todayKey, nowMinutes]
    );

    const activeItem = useMemo(() => {
        const chosen = daySlots.find(item => item.slot.id === selectedSlotId);
        return chosen ?? pickDefaultSlot(daySlots);
    }, [daySlots, selectedSlotId]);

    const activeTopic = activeItem ? topics.find(t => t.id === activeItem.slot.topicId) : undefined;
    const activeContent = activeTopic ? actions.getCurrentContent(activeTopic.id) : null;

    const hasTopics = topics.length > 0;
    const hasSlots = slots.length > 0;

    const gate = useOnboardingGate({
        hasTopics,
        hasSchedule: hasSlots,
        dataLoading: topicsLoading || plannerLoading
    });

    const getContentTitle = (topicId: string): string | null => {
        const content = actions.getCurrentContent(topicId);
        if (!content) return null;
        return content.completed ? 'Todos os conteúdos concluídos' : content.title;
    };

    const handleDayChange = (next: number) => {
        setDayOffset(next);
        setSelectedSlotId(undefined);
    };

    const handleToggleComplete = async (slotId: string, completed: boolean) => {
        try {
            await sessions.setCompleted(slotId, completed);
            if (completed) {
                studyDayService.registerManualCheck().catch(console.error);
                studyTimerService.clearProgress(`planner-${slotId}-${selectedDate}`);
            }
        } catch (error) {
            console.error('Erro ao atualizar sessão:', error);
        }
    };

    const handleMinuteTick = async (minutes: number) => {
        if (!activeItem || !activeTopic || !activeContent) return;
        if (isProcessingMinute.current) return;
        isProcessingMinute.current = true;

        try {
            await sessions.addMinutes(activeItem.slot.id, minutes);
            await actions.registerMinutes(activeTopic.id, activeContent.id, minutes);
        } catch (error) {
            console.error('Erro no handleMinuteTick:', error);
        } finally {
            isProcessingMinute.current = false;
        }
    };

    const handleCompleteBlock = async () => {
        if (!activeItem) return;
        await handleToggleComplete(activeItem.slot.id, true);
    };

    const handleCompleteReview = async (topicId: string, contentId: string) => {
        await actions.completeReview(topicId, contentId);
    };

    const handleUndoReview = async (topicId: string, contentId: string) => {
        await actions.undoReview(topicId, contentId);
    };

    if (topicsLoading || plannerLoading || gate.loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Carregando...</div>
            </div>
        );
    }

    if (gate.showSetup || gate.showReady) {
        return (
            <div className={styles.dashboard}>
                {banner}
                <GettingStarted
                    scheduleKind="planner"
                    hasTopics={hasTopics}
                    hasSchedule={hasSlots}
                    onAddTopics={() => setIsEditalFlowOpen(true)}
                    onConfigureSchedule={() => setIsSetupOpen(true)}
                    ready={gate.showReady}
                    onFinish={gate.complete}
                    onSkip={gate.dismiss}
                />

                <NewEditalFlow
                    isOpen={isEditalFlowOpen}
                    onClose={() => setIsEditalFlowOpen(false)}
                    onCompleted={refreshTopics}
                />

                <PlannerSetupModal
                    isOpen={isSetupOpen}
                    onClose={() => setIsSetupOpen(false)}
                    topics={topics}
                    initialSlots={slots}
                    saving={plannerSaving}
                    onSave={savePlanner}
                />
            </div>
        );
    }

    const renderCenter = () => {
        if (!isToday) {
            return (
                <Widget title="Estudo Atual">
                    <div className={styles.emptyState}>
                        <p>O estudo só pode ser iniciado nos horários de hoje</p>
                    </div>
                </Widget>
            );
        }

        if (!activeItem) {
            return (
                <Widget title="Estudo Atual">
                    <div className={styles.emptyState}>
                        <p>Nenhum horário de estudo planejado para hoje</p>
                    </div>
                </Widget>
            );
        }

        if (!activeTopic) {
            return (
                <Widget title="Estudo Atual">
                    <div className={styles.emptyState}>
                        <p>O tópico deste horário foi removido. Ajuste seu cronograma.</p>
                    </div>
                </Widget>
            );
        }

        if (!activeContent) {
            return (
                <Widget title="Estudo Atual">
                    <div className={styles.emptyState}>
                        <p>Este tópico ainda não tem conteúdos cadastrados</p>
                    </div>
                </Widget>
            );
        }

        const sessionKey = `planner-${activeItem.slot.id}-${selectedDate}`;

        return (
            <Widget>
                <StudyWidget
                    key={sessionKey}
                    sessionKey={sessionKey}
                    topicId={activeTopic.id}
                    contentId={activeContent.id}
                    topicName={activeTopic.name}
                    contentTitle={activeContent.title}
                    estimatedTime={activeItem.plannedMinutes}
                    onMinuteTick={handleMinuteTick}
                    onFinishContent={(contentId) => actions.finishContent(activeTopic.id, contentId)}
                    onCompleteBlock={handleCompleteBlock}
                    checklist={activeContent.checklist}
                    onUpdateChecklist={(items) => actions.updateChecklist(activeTopic.id, activeContent.id, items)}
                    questionLists={activeContent.studyData?.questionLists}
                    onUpdateQuestions={(lists) => actions.updateQuestions(activeTopic.id, activeContent.id, lists)}
                    notes={parseNotes(activeContent.studyData?.notes)}
                    onUpdateNotes={(notes) => actions.updateNotes(activeTopic.id, activeContent.id, notes)}
                />
            </Widget>
        );
    };

    return (
        <div className={styles.dashboard}>
            {banner}
            {gate.showReminder && (
                <SetupReminderBanner
                    hasTopics={hasTopics}
                    scheduleKind="planner"
                    onContinue={gate.reopen}
                />
            )}
            <div className={styles.leftColumn}>
                <Widget title="Cronograma">
                    <PlannerDayWidget
                        dateKey={selectedDate}
                        todayKey={todayKey}
                        items={daySlots}
                        topics={topics}
                        activeSlotId={activeItem?.slot.id}
                        interactive={isToday}
                        getCurrentContentTitle={getContentTitle}
                        onSelect={setSelectedSlotId}
                        onToggleComplete={handleToggleComplete}
                        onPrevDay={() => handleDayChange(dayOffset - 1)}
                        onNextDay={() => handleDayChange(dayOffset + 1)}
                        onToday={() => handleDayChange(0)}
                        onEditPlanner={() => navigate('/cycle', { state: { editSchedule: true } })}
                    />
                </Widget>
            </div>

            <div className={styles.centerColumn}>
                {renderCenter()}
            </div>

            <div className={styles.rightColumn}>
                <StudyStreakWeek />
                <TasksWidget />
                <ReviewWidget
                    topics={topics}
                    onCompleteReview={handleCompleteReview}
                    onUndoReview={handleUndoReview}
                />
            </div>
        </div>
    );
};
