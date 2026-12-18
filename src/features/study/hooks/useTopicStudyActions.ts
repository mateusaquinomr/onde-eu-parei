import { useCallback } from 'react';
import { calculateNextReviewDate, getUndoReviewState } from '@/features/reviews/services/reviewService';
import type { Content, ChecklistItem, QuestionList, Topic } from '@/features/topics/types/topic.types';
import type { Note } from '../types/study.types';

type UpdateTopic = (id: string, data: Partial<Topic>) => Promise<unknown>;
type AddStudyMinutes = (id: string, minutes: number) => Promise<unknown>;

export const parseNotes = (notesString?: string): Note[] => {
    if (!notesString) return [];
    try {
        return JSON.parse(notesString) as Note[];
    } catch {
        return [];
    }
};

export function useTopicStudyActions(
    topics: Topic[],
    updateTopic: UpdateTopic,
    addStudyMinutes: AddStudyMinutes
) {
    const getCurrentContent = useCallback((topicId: string): Content | null => {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) return null;
        const pending = [...topic.contents]
            .sort((a, b) => a.order - b.order)
            .find(c => !c.completed);
        if (pending) return pending;
        return topic.contents.length > 0
            ? [...topic.contents].sort((a, b) => a.order - b.order)[topic.contents.length - 1]
            : null;
    }, [topics]);

    const patchContent = useCallback(async (
        topicId: string,
        contentId: string,
        patch: (content: Content) => Content
    ) => {
        const topic = topics.find(t => t.id === topicId);
        if (!topic) return;
        const contents = topic.contents.map(c => (c.id === contentId ? patch(c) : c));
        await updateTopic(topic.id, { contents });
    }, [topics, updateTopic]);

    const updateChecklist = useCallback((topicId: string, contentId: string, items: ChecklistItem[]) =>
        patchContent(topicId, contentId, c => ({ ...c, checklist: items })), [patchContent]);

    const updateQuestions = useCallback((topicId: string, contentId: string, lists: QuestionList[]) =>
        patchContent(topicId, contentId, c => ({
            ...c,
            studyData: { ...c.studyData, questionLists: lists },
        })), [patchContent]);

    const updateNotes = useCallback((topicId: string, contentId: string, notes: Note[]) =>
        patchContent(topicId, contentId, c => ({
            ...c,
            studyData: { ...c.studyData, notes: JSON.stringify(notes) },
        })), [patchContent]);

    const registerMinutes = useCallback(async (topicId: string, contentId: string, minutes: number) => {
        await patchContent(topicId, contentId, c => ({
            ...c,
            studyData: {
                ...c.studyData,
                totalTimeSpent: (c.studyData?.totalTimeSpent || 0) + minutes,
                startedAt: c.studyData?.startedAt || new Date(),
            },
        }));
        await addStudyMinutes(topicId, minutes);
    }, [patchContent, addStudyMinutes]);

    const finishContent = useCallback((topicId: string, contentId: string) => {
        const completedAt = new Date();
        return patchContent(topicId, contentId, c => ({
            ...c,
            completed: true,
            studyData: {
                ...c.studyData,
                completedAt,
                nextReviewDate: calculateNextReviewDate(completedAt, c.studyData?.reviewHistory),
            },
        }));
    }, [patchContent]);

    const completeReview = useCallback((topicId: string, contentId: string) => {
        const now = new Date();
        return patchContent(topicId, contentId, c => {
            const history = [
                ...(c.studyData?.reviewHistory || []),
                { id: crypto.randomUUID(), date: now, duration: 0, notes: '' },
            ];
            return {
                ...c,
                studyData: {
                    ...c.studyData,
                    lastReviewDate: now,
                    nextReviewDate: calculateNextReviewDate(now, history),
                    reviewHistory: history,
                },
            };
        });
    }, [patchContent]);

    const undoReview = useCallback((topicId: string, contentId: string) =>
        patchContent(topicId, contentId, c => {
            if (!c.studyData?.reviewHistory?.length) return c;
            return {
                ...c,
                studyData: { ...c.studyData, ...getUndoReviewState(c.studyData) },
            };
        }), [patchContent]);

    return {
        getCurrentContent,
        updateChecklist,
        updateQuestions,
        updateNotes,
        registerMinutes,
        finishContent,
        completeReview,
        undoReview,
    };
}
