import type { Topic } from '@/features/topics/types/topic.types';
import type { DaySlot } from '../../types/planner.types';
import {
    NOTEBOOK_COLORS,
    STATUS_LABELS,
    formatDateLabel,
    formatDuration,
} from '../../utils/plannerUtils';
import styles from './PlannerDayWidget.module.css';

interface PlannerDayWidgetProps {
    dateKey: string;
    todayKey: string;
    items: DaySlot[];
    topics: Topic[];
    activeSlotId?: string;
    interactive: boolean;
    getCurrentContentTitle: (topicId: string) => string | null;
    onSelect: (slotId: string) => void;
    onToggleComplete: (slotId: string, completed: boolean) => void;
    onPrevDay: () => void;
    onNextDay: () => void;
    onToday: () => void;
    onEditPlanner: () => void;
}

export function PlannerDayWidget({
    dateKey,
    todayKey,
    items,
    topics,
    activeSlotId,
    interactive,
    getCurrentContentTitle,
    onSelect,
    onToggleComplete,
    onPrevDay,
    onNextDay,
    onToday,
    onEditPlanner,
}: PlannerDayWidgetProps) {
    const totalPlanned = items.reduce((sum, item) => sum + item.plannedMinutes, 0);
    const totalStudied = items.reduce((sum, item) => sum + item.studiedMinutes, 0);
    const doneCount = items.filter(item => item.completed).length;

    return (
        <div className={styles.widget}>
            <div className={styles.nav}>
                <button type="button" className={styles.navButton} onClick={onPrevDay} title="Dia anterior">
                    <span className="material-icons">chevron_left</span>
                </button>

                <div className={styles.navCenter}>
                    <span className={styles.navLabel}>{formatDateLabel(dateKey, todayKey)}</span>
                    {dateKey !== todayKey && (
                        <button type="button" className={styles.todayLink} onClick={onToday}>
                            Voltar para hoje
                        </button>
                    )}
                </div>

                <button type="button" className={styles.navButton} onClick={onNextDay} title="Próximo dia">
                    <span className="material-icons">chevron_right</span>
                </button>
            </div>

            {items.length > 0 && (
                <div className={styles.totals}>
                    <span>{doneCount}/{items.length} concluídos</span>
                    <span>{formatDuration(totalStudied)} de {formatDuration(totalPlanned)}</span>
                </div>
            )}

            {items.length === 0 ? (
                <div className={styles.empty}>
                    <p>Nenhum horário de estudo neste dia</p>
                    <button type="button" className={styles.editLink} onClick={onEditPlanner}>
                        Editar cronograma
                    </button>
                </div>
            ) : (
                <div className={styles.list}>
                    {items.map(item => {
                        const topic = topics.find(t => t.id === item.slot.topicId);
                        const contentTitle = topic ? getCurrentContentTitle(topic.id) : null;
                        const isActive = interactive && item.slot.id === activeSlotId;
                        const isNow = item.status === 'pendente' || item.status === 'em_andamento';
                        const stateClass = interactive && isNow && !isActive
                            ? styles.cardNowIdle
                            : styles[`card_${item.status}`];

                        return (
                            <div
                                key={item.slot.id}
                                className={`${styles.card} ${stateClass} ${isActive ? styles.cardSelected : ''} ${interactive ? styles.cardClickable : ''}`}
                                onClick={() => interactive && onSelect(item.slot.id)}
                            >
                                {/* <span
                                    className={styles.colorBar}
                                    style={{
                                        background: topic
                                            ? NOTEBOOK_COLORS[topic.notebookColor]
                                            : 'var(--surface-border-muted)',
                                    }}
                                /> */}

                                <div className={styles.cardBody}>
                                    <div className={styles.cardTop}>
                                        <span className={styles.time}>
                                            {item.slot.startTime} – {item.slot.endTime}
                                        </span>
                                        {!item.completed && (
                                            <span className={`${styles.status} ${styles[`status_${item.status}`]}`}>
                                                {STATUS_LABELS[item.status]}
                                            </span>
                                        )}
                                    </div>

                                    <span className={styles.topicName}>
                                        {topic?.name ?? 'Tópico removido'}
                                    </span>

                                    <div className={styles.lastContent}>
                                        <span className={styles.lastContentLabel}>Você parou:</span>
                                        {contentTitle && (
                                            <span className={styles.lastContentText}>{contentTitle}</span>
                                        )}
                                    </div>



                                    {/* <span className={styles.progress}>
                                        {formatDuration(item.studiedMinutes)} / {formatDuration(item.plannedMinutes)}
                                    </span> */}
                                </div>

                                <button
                                    type="button"
                                    className={`${styles.checkButton} ${item.completed ? styles.checkButtonDone : ''}`}
                                    disabled={!interactive}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onToggleComplete(item.slot.id, !item.completed);
                                    }}
                                    title={item.completed ? 'Desmarcar conclusão' : 'Marcar como concluído'}
                                >
                                    {item.completed && <span className="material-icons">check</span>}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
