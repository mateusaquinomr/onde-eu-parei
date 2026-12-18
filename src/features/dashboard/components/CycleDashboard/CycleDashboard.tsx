import { useState, useEffect, useMemo, useCallback, useRef, type ReactNode } from 'react';
import { StudyWidget } from '@/features/study/components/study-widget/StudyWidget';
import { studyTimerService } from '@/features/study/services/studyTimerService';
import { TasksWidget } from '@/features/tasks/components/tasks-widget/TasksWidget';
import { ReviewWidget } from '@/features/reviews/components/review-widget/ReviewWidget';
import { calculateNextReviewDate, getUndoReviewState } from '@/features/reviews/services/reviewService';
import { TimelineInfinite } from '@/features/cycle/components/TimelineInfinite/TimelineInfinite';
import { CreateCycleModal } from '@/features/cycle/components/CreateCycleModal/CreateCycleModal';
import { NewEditalFlow } from '@/features/editais/components/new-edital/NewEditalFlow';
import { Widget } from '../Widget/Widget';
import { GettingStarted } from '../GettingStarted/GettingStarted';
import { useOnboardingGate } from '../../hooks/useOnboarding';
import { SetupReminderBanner } from '../SetupReminderBanner/SetupReminderBanner';
import { StudyStreakWeek } from '@/features/performance/components/StudyStreakWeek/StudyStreakWeek';
import { studyDayService } from '@/features/performance/services/studyDayService';
import { useTopics } from '@/features/topics/hooks/useTopics';
import { useCycle } from '@/features/cycle/hooks/useCycle';
import type { CycleBlock } from '@/features/cycle/types/cycle.types';
import type { Content, ChecklistItem, QuestionList } from '@/features/topics/types/topic.types';
import type { Note } from '@/features/study/types/study.types';
import styles from '../../pages/DashboardPage.module.css';

interface CycleDashboardProps {
    banner?: ReactNode;
}

export const CycleDashboard = ({ banner }: CycleDashboardProps) => {
    const { topics, loading: topicsLoading, updateTopic, addStudyMinutes, refresh: refreshTopics } = useTopics();
    const {
        currentCycle,
        loading: cycleLoading,
        completeBlock,
        decrementBlockMinutes,
        config,
        isConfigModalOpen,
        currentStep,
        nextStep,
        prevStep,
        updateConfig,
        addRule,
        removeRule,
        selectTopics,
        generateCycle,
        openConfigModalSelectingAll,
        closeConfigModal
    } = useCycle({ autoOpenConfigModal: false });

    const [isEditalFlowOpen, setIsEditalFlowOpen] = useState(false);

    const [activeBlockId, setActiveBlockId] = useState<string | undefined>();

    const [currentContent, setCurrentContent] = useState<{
        contentId: string;
        contentTitle: string;
        checklist?: ChecklistItem[];
        questionLists?: QuestionList[];
        notes?: Note[];
    } | null>(null);

    const hasTopics = topics.length > 0;
    const hasCycle = currentCycle !== null && currentCycle.blocks.length > 0;
    const isLoading = topicsLoading || cycleLoading;

    const gate = useOnboardingGate({
        hasTopics,
        hasSchedule: hasCycle,
        dataLoading: isLoading
    });

    const getCurrentContentFromTopic = useCallback((topicId: string): Content | null => {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) return null;
        const pendingContent = topic.contents.find(c => !c.completed);
        if (pendingContent) return pendingContent;
        return topic.contents.length > 0 ? topic.contents[topic.contents.length - 1] : null;
    }, [topics]);

    const getContentTitle = useCallback((topicId: string, blockContent?: string): string => {
        if (blockContent && blockContent !== "Clique para começar") {
            return blockContent;
        }
        const content = getCurrentContentFromTopic(topicId);
        if (!content) return "Nenhum conteúdo";
        if (content.completed) return "✓ Concluído";
        return content.title;
    }, [getCurrentContentFromTopic]);

    const cycleBlocks: CycleBlock[] = useMemo(() => {
        if (!currentCycle?.blocks) return [];

        return currentCycle.blocks.map(block => ({
            id: block.id,
            topicId: block.topicId,
            topicName: block.topicName,
            position: block.position,
            minutes: block.minutes,
            originalMinutes: block.originalMinutes ?? block.minutes,
            completed: block.completed || false,
            currentContent: block.currentContent || getContentTitle(block.topicId),
        }));
    }, [currentCycle, getContentTitle]);

    useEffect(() => {
        if (cycleBlocks.length > 0 && !activeBlockId) {
            const firstPendingBlock = cycleBlocks.find(block => !block.completed);
            setActiveBlockId(firstPendingBlock?.id || cycleBlocks[0]?.id);
        }
    }, [cycleBlocks, activeBlockId]);

    const parseNotes = (notesString?: string): Note[] => {
        if (!notesString) return [];
        try {
            return JSON.parse(notesString) as Note[];
        } catch {
            return [];
        }
    };

    useEffect(() => {
        if (!activeBlockId) {
            setCurrentContent(null);
            return;
        }

        const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
        if (!activeBlock) return;

        const content = getCurrentContentFromTopic(activeBlock.topicId);

        if (content) {
            setCurrentContent({
                contentId: content.id,
                contentTitle: content.title,
                checklist: content.checklist,
                questionLists: content.studyData?.questionLists,
                notes: parseNotes(content.studyData?.notes),
            });
        } else {
            setCurrentContent(null);
        }
    }, [activeBlockId, cycleBlocks, topics, getCurrentContentFromTopic]);

    const handleBlockSelect = (blockId: string) => {
        setActiveBlockId(blockId);
    };

    const handleUpdateChecklist = async (items: ChecklistItem[]) => {
        if (!activeBlockId || !currentContent) return;
        const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
        if (!activeBlock) return;
        const topic = topics.find(t => t.id === activeBlock.topicId);
        if (topic) {
            const updatedContents = topic.contents.map(c =>
                c.id === currentContent.contentId
                    ? { ...c, checklist: items }
                    : c
            );
            await updateTopic(topic.id, { contents: updatedContents });
            setCurrentContent(prev => prev ? { ...prev, checklist: items } : null);
        }
    };

    const handleUpdateQuestions = async (lists: QuestionList[]) => {
        if (!activeBlockId || !currentContent) return;
        const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
        if (!activeBlock) return;
        const topic = topics.find(t => t.id === activeBlock.topicId);
        if (topic) {
            const updatedContents = topic.contents.map(c =>
                c.id === currentContent.contentId
                    ? {
                        ...c,
                        studyData: {
                            ...c.studyData,
                            questionLists: lists
                        }
                    }
                    : c
            );
            await updateTopic(topic.id, { contents: updatedContents });
            setCurrentContent(prev => prev ? { ...prev, questionLists: lists } : null);
        }
    };

    const handleUpdateNotes = async (notes: Note[]) => {
        if (!activeBlockId || !currentContent) return;
        const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
        if (!activeBlock) return;
        const topic = topics.find(t => t.id === activeBlock.topicId);
        if (topic) {
            const serialized = JSON.stringify(notes);
            const updatedContents = topic.contents.map(c =>
                c.id === currentContent.contentId
                    ? {
                        ...c,
                        studyData: {
                            ...c.studyData,
                            notes: serialized
                        }
                    }
                    : c
            );
            await updateTopic(topic.id, { contents: updatedContents });
            setCurrentContent(prev => prev ? { ...prev, notes } : null);
        }
    };

    const handleTimeUpdate = (elapsedSeconds: number) => {
        return;
    };

    const isProcessingMinute = useRef(false);

    const handleMinuteTick = async (minutes: number) => {
        if (!activeBlockId) return;

        if (isProcessingMinute.current) return;
        isProcessingMinute.current = true;

        try {
            await decrementBlockMinutes(activeBlockId, minutes);

            const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
            const topic = topics.find(t => t.id === activeBlock?.topicId);

            if (topic && currentContent) {
                const content = topic.contents.find(c => c.id === currentContent.contentId);
                if (content) {
                    const currentTime = content.studyData?.totalTimeSpent || 0;
                    const updatedContents = topic.contents.map(c =>
                        c.id === currentContent.contentId
                            ? {
                                ...c,
                                studyData: {
                                    ...c.studyData,
                                    totalTimeSpent: currentTime + minutes,
                                    startedAt: c.studyData?.startedAt || new Date()
                                }
                            }
                            : c
                    );
                    await updateTopic(topic.id, { contents: updatedContents });
                }
            }

            if (topic) {
                await addStudyMinutes(topic.id, minutes);
            }
        } catch (error) {
            console.error('Erro no handleMinuteTick:', error);
        } finally {
            isProcessingMinute.current = false;
        }
    };

    const handleFinishContent = async (contentId: string) => {
        if (!activeBlockId) return;

        const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);
        if (!activeBlock) return;

        const topic = topics.find(t => t.id === activeBlock.topicId);
        if (!topic) return;

        const completedAt = new Date();
        const updatedContents = topic.contents.map(c =>
            c.id === contentId
                ? {
                    ...c,
                    completed: true,
                    studyData: {
                        ...c.studyData,
                        completedAt,
                        nextReviewDate: calculateNextReviewDate(completedAt, c.studyData?.reviewHistory)
                    }
                }
                : c
        );
        await updateTopic(topic.id, { contents: updatedContents });
    };

    const handleCompleteBlock = async (blockId: string) => {
        await completeBlock(blockId);
        studyDayService.registerManualCheck().catch(console.error);
        studyTimerService.clearProgress(blockId);

        const currentBlockIndex = cycleBlocks.findIndex(b => b.id === blockId);
        const nextBlock = cycleBlocks.find((b, idx) => idx > currentBlockIndex && !b.completed);

        if (nextBlock) {
            setActiveBlockId(nextBlock.id);
        } else {
            const firstPendingBlock = cycleBlocks.find(b => !b.completed && b.id !== blockId);
            if (firstPendingBlock) {
                setActiveBlockId(firstPendingBlock.id);
            } else {
                setActiveBlockId(undefined);
                setCurrentContent(null);
            }
        }
    };

    const handleCompleteReview = async (topicId: string, contentId: string) => {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) return;

        const content = topic.contents.find(c => c.id === contentId);
        if (!content) return;

        const now = new Date();
        const newHistoryEntry = {
            id: crypto.randomUUID(),
            date: now,
            duration: 0,
            notes: ''
        };
        const updatedHistory = [...(content.studyData?.reviewHistory || []), newHistoryEntry];

        const updatedContents = topic.contents.map(c =>
            c.id === contentId
                ? {
                    ...c,
                    studyData: {
                        ...c.studyData,
                        lastReviewDate: now,
                        nextReviewDate: calculateNextReviewDate(now, updatedHistory),
                        reviewHistory: updatedHistory
                    }
                }
                : c
        );
        await updateTopic(topic.id, { contents: updatedContents });
    };

    const handleUndoReview = async (topicId: string, contentId: string) => {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) return;

        const content = topic.contents.find(c => c.id === contentId);
        if (!content?.studyData?.reviewHistory?.length) return;

        const updatedContents = topic.contents.map(c =>
            c.id === contentId
                ? { ...c, studyData: { ...c.studyData, ...getUndoReviewState(c.studyData) } }
                : c
        );
        await updateTopic(topic.id, { contents: updatedContents });
    };

    const activeBlock = cycleBlocks.find(block => block.id === activeBlockId);

    if (isLoading || gate.loading) {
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
                    scheduleKind="cycle"
                    hasTopics={hasTopics}
                    hasSchedule={hasCycle}
                    onAddTopics={() => setIsEditalFlowOpen(true)}
                    onConfigureSchedule={openConfigModalSelectingAll}
                    ready={gate.showReady}
                    onFinish={gate.complete}
                    onSkip={gate.dismiss}
                />

                <NewEditalFlow
                    isOpen={isEditalFlowOpen}
                    onClose={() => setIsEditalFlowOpen(false)}
                    onCompleted={refreshTopics}
                />

                <CreateCycleModal
                    isOpen={isConfigModalOpen}
                    onClose={closeConfigModal}
                    topics={topics}
                    config={config}
                    currentStep={currentStep}
                    onNext={nextStep}
                    onPrev={prevStep}
                    onUpdateConfig={updateConfig}
                    onAddRule={addRule}
                    onRemoveRule={removeRule}
                    onSelectTopics={selectTopics}
                    onGenerate={generateCycle}
                />
            </div>
        );
    }

    return (
        <div className={styles.dashboard}>
            {banner}
            {gate.showReminder && (
                <SetupReminderBanner
                    hasTopics={hasTopics}
                    scheduleKind="cycle"
                    onContinue={gate.reopen}
                />
            )}
            <div className={styles.leftColumn}>
                <Widget title="Ciclo de Estudo">
                    <TimelineInfinite
                        blocks={cycleBlocks}
                        activeBlockId={activeBlockId}
                        onBlockSelect={handleBlockSelect}
                    />
                </Widget>
            </div>

            <div className={styles.centerColumn}>
                {activeBlock && currentContent ? (
                    <Widget>
                        {/* <Widget title="Estude agora"></Widget> */}
                        <StudyWidget
                            key={activeBlockId}
                            sessionKey={activeBlockId!}
                            topicId={activeBlock.topicId}
                            contentId={currentContent.contentId}
                            topicName={activeBlock.topicName}
                            contentTitle={currentContent.contentTitle}
                            estimatedTime={activeBlock.originalMinutes ?? activeBlock.minutes}
                            onTimeUpdate={handleTimeUpdate}
                            onMinuteTick={handleMinuteTick}
                            onFinishContent={(contentId) => handleFinishContent(contentId)}
                            onCompleteBlock={handleCompleteBlock}
                            checklist={currentContent.checklist}
                            onUpdateChecklist={handleUpdateChecklist}
                            questionLists={currentContent.questionLists}
                            onUpdateQuestions={handleUpdateQuestions}
                            notes={currentContent.notes}
                            onUpdateNotes={handleUpdateNotes}
                        />
                    </Widget>
                ) : (
                    <Widget title="Estudo Atual">
                        <div className={styles.emptyState}>
                            <p>Selecione um bloco para começar</p>
                        </div>
                    </Widget>
                )}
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