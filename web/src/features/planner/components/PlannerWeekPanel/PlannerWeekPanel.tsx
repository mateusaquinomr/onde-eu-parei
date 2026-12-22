import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import { Coachmark } from '@/shared/components/ui/Coachmark/Coachmark';
import { DiscardChangesModal } from '@/shared/components/ui/DiscardChangesModal/DiscardChangesModal';
import type { Topic } from '@/features/topics/types/topic.types';
import {
    NOTEBOOK_COLORS,
    STATUS_LABELS,
    WEEKDAY_SHORT,
    formatDuration,
    formatShortDate,
    formatWeekRange,
    type WeekDay,
} from '../../utils/plannerUtils';
import styles from './PlannerWeekPanel.module.css';

interface PlannerWeekPanelProps {
    weekStart: string;
    todayKey: string;
    isCurrentWeek: boolean;
    days: WeekDay[];
    topics: Topic[];
    loading: boolean;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onCurrentWeek: () => void;
    canGoNext: boolean;
    isEditing: boolean;
    hasUnsavedChanges: boolean;
    editor: ReactNode;
    onEdit: () => void;
    onExitEdit: () => void;
}

export function PlannerWeekPanel({
    weekStart,
    todayKey,
    isCurrentWeek,
    days,
    topics,
    loading,
    onPrevWeek,
    onNextWeek,
    onCurrentWeek,
    canGoNext,
    isEditing,
    hasUnsavedChanges,
    editor,
    onEdit,
    onExitEdit,
}: PlannerWeekPanelProps) {
    const [isDiscardOpen, setIsDiscardOpen] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const todayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const scroller = scrollRef.current;
        if (!scroller) return;

        const column = todayRef.current;
        scroller.scrollLeft = column
            ? Math.max(0, column.offsetLeft - (scroller.clientWidth - column.clientWidth) / 2)
            : 0;
    }, [weekStart, todayKey]);

    const handleCloseEditor = () => {
        if (hasUnsavedChanges) {
            setIsDiscardOpen(true);
            return;
        }
        onExitEdit();
    };

    const handleDiscard = () => {
        setIsDiscardOpen(false);
        onExitEdit();
    };

    const orderedDays = days.map(day => ({
        ...day,
        weekday: new Date(`${day.date}T00:00:00`).getDay(),
    }));

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.titleGroup}>
                    <Text variant="cardTitle">
                        {isEditing ? 'Editar cronograma' : 'Semana'}
                    </Text>
                    {!isEditing && (
                        <span className={styles.subtitle}>{formatWeekRange(weekStart)}</span>
                    )}
                </div>

                {isEditing ? (
                    <Button
                        variant="ghost"
                        icon={<span className="material-icons">close</span>}
                        onClick={handleCloseEditor}
                        aria-label="Sair da edição"
                    />
                ) : (
                    <div className={styles.nav}>
                        {!isCurrentWeek && (
                            <button type="button" className={styles.currentLink} onClick={onCurrentWeek}>
                                Semana atual
                            </button>
                        )}
                        <button type="button" className={styles.navButton} onClick={onPrevWeek} title="Semana anterior">
                            <span className="material-icons">chevron_left</span>
                        </button>
                        <button
                            type="button"
                            className={styles.navButton}
                            onClick={onNextWeek}
                            disabled={!canGoNext}
                            title="Próxima semana"
                        >
                            <span className="material-icons">chevron_right</span>
                        </button>
                        <Coachmark
                            id="planner-edit-schedule"
                            message="Você pode ajustar os dias e horários do seu cronograma por aqui."
                        >
                            <Button
                                variant="ghost"
                                icon={<span className="material-icons-outlined">tune</span>}
                                onClick={onEdit}
                                aria-label="Editar cronograma"
                            />
                        </Coachmark>
                    </div>
                )}
            </div>

            {isEditing ? (
                <div className={styles.editor}>{editor}</div>
            ) : (
            <div className={styles.gridScroll} ref={scrollRef}>
            <div className={`${styles.grid} ${loading ? styles.gridLoading : ''}`}>
                {orderedDays.map(day => (
                    <div
                        key={day.date}
                        ref={day.date === todayKey ? todayRef : undefined}
                        className={`${styles.dayColumn} ${day.date === todayKey ? styles.dayToday : ''}`}
                    >
                        <div className={styles.dayHeader}>
                            <span className={styles.dayName}>{WEEKDAY_SHORT[day.weekday]}</span>
                            <span className={styles.dayDate}>{formatShortDate(day.date)}</span>
                        </div>

                        {day.items.length === 0 && <span className={styles.emptyDay}>Livre</span>}

                        {day.items.map(item => {
                            const topic = topics.find(t => t.id === item.slot.topicId);
                            return (
                                <div
                                    key={item.slot.id}
                                    className={`${styles.slot} ${styles[`slot_${item.status}`]}`}
                                >
                                    <span
                                        className={styles.slotBar}
                                        style={{
                                            background: topic
                                                ? NOTEBOOK_COLORS[topic.notebookColor]
                                                : 'var(--surface-border-muted)',
                                        }}
                                    />
                                    <div className={styles.slotBody}>
                                        <span className={styles.slotTime}>
                                            {item.slot.startTime} – {item.slot.endTime}
                                        </span>
                                        <span className={styles.slotTopic}>
                                            {topic?.name ?? 'Tópico removido'}
                                        </span>
                                        {!item.completed && (
                                            <span className={`${styles.status} ${styles[`status_${item.status}`]}`}>
                                                {STATUS_LABELS[item.status]}
                                            </span>
                                        )}
                                        <span className={styles.slotProgress}>
                                            {formatDuration(item.studiedMinutes)} / {formatDuration(item.plannedMinutes)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            </div>
            )}

            <DiscardChangesModal
                isOpen={isDiscardOpen}
                onKeepEditing={() => setIsDiscardOpen(false)}
                onDiscard={handleDiscard}
            />
        </div>
    );
}
