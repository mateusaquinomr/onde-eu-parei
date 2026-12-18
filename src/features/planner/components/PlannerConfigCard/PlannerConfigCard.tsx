import { Text } from '@/shared/components/ui/Text/Text';
import type { Topic } from '@/features/topics/types/topic.types';
import type { PlannerSlot } from '../../types/planner.types';
import {
    NOTEBOOK_COLORS,
    formatDuration,
    getWeeklyMinutes,
    slotDuration,
} from '../../utils/plannerUtils';
import styles from './PlannerConfigCard.module.css';

interface PlannerConfigCardProps {
    slots: PlannerSlot[];
    topics: Topic[];
    updatedAt: string | null;
}

const formatDate = (value: string | null): string => {
    if (!value) return 'N/A';
    const date = new Date(value);
    if (isNaN(date.getTime())) return 'Data inválida';
    return date.toLocaleDateString('pt-BR');
};

export function PlannerConfigCard({ slots, topics, updatedAt }: PlannerConfigCardProps) {
    const weeklyMinutes = getWeeklyMinutes(slots);
    const studyDays = new Set(slots.map(slot => slot.weekday)).size;

    const totals = new Map<string, number>();
    slots.forEach(slot => {
        totals.set(slot.topicId, (totals.get(slot.topicId) ?? 0) + slotDuration(slot));
    });

    const topicRows = [...totals.entries()]
        .map(([topicId, minutes]) => ({
            topic: topics.find(t => t.id === topicId),
            minutes,
        }))
        .sort((a, b) => b.minutes - a.minutes);

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <Text variant="cardTitle" className={styles.title}>
                    Preferências do Cronograma
                </Text>
            </div>

            <div className={styles.dates}>
                <Text variant="caption" className={styles.dateItem}>
                    Atualização: {formatDate(updatedAt)}
                </Text>
            </div>

            <div className={styles.section}>
                <Text variant="label">Carga semanal</Text>
                <div className={styles.hoursRow}>
                    <div className={styles.hourItem}>
                        <Text variant="caption">Total</Text>
                        <Text variant="body" className={styles.hourValue}>
                            {formatDuration(weeklyMinutes)}
                        </Text>
                    </div>
                    <div className={styles.hourDivider}>|</div>
                    <div className={styles.hourItem}>
                        <Text variant="caption">Dias de estudo</Text>
                        <Text variant="body" className={styles.hourValue}>
                            {studyDays}
                        </Text>
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <Text variant="label">Tópicos ({topicRows.length})</Text>
                <div className={styles.topicsList}>
                    {topicRows.map(({ topic, minutes }, index) => (
                        <div key={topic?.id ?? `removed-${index}`} className={styles.topicItem}>
                            <span
                                className={styles.topicDot}
                                style={{
                                    background: topic
                                        ? NOTEBOOK_COLORS[topic.notebookColor]
                                        : 'var(--surface-border-muted)',
                                }}
                            />
                            <span className={styles.topicName}>{topic?.name ?? 'Tópico removido'}</span>
                            <span className={styles.topicTime}>{formatDuration(minutes)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
