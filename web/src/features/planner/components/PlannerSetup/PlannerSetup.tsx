import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/shared/components/ui/Button/Button';
import type { Topic } from '@/features/topics/types/topic.types';
import type { PlannerSlot } from '../../types/planner.types';
import {
    NOTEBOOK_COLORS,
    WEEKDAY_LONG,
    WEEKDAY_ORDER,
    WEEKDAY_SHORT,
    formatDuration,
    getSlotIssues,
    getWeeklyMinutes,
    isValidTime,
    minutesToTime,
    slotDuration,
    sortSlots,
    timeToMinutes,
} from '../../utils/plannerUtils';
import styles from './PlannerSetup.module.css';

interface PlannerSetupProps {
    topics: Topic[];
    initialSlots: PlannerSlot[];
    saving: boolean;
    onSave: (slots: PlannerSlot[]) => Promise<unknown>;
    onDirtyChange?: (dirty: boolean) => void;
}

const serialize = (slots: PlannerSlot[]) =>
    JSON.stringify(
        sortSlots(slots).map(({ weekday, startTime, endTime, topicId }) => ({
            weekday,
            startTime,
            endTime,
            topicId,
        })).sort((a, b) => a.weekday - b.weekday)
    );

export function PlannerSetup({ topics, initialSlots, saving, onSave, onDirtyChange }: PlannerSetupProps) {
    const [draft, setDraft] = useState<PlannerSlot[]>(initialSlots);
    const [activeDay, setActiveDay] = useState<number>(WEEKDAY_ORDER[0]);
    const [copyOpen, setCopyOpen] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [justSaved, setJustSaved] = useState(false);

    useEffect(() => {
        setDraft(initialSlots);
    }, [initialSlots]);

    useEffect(() => {
        if (!justSaved) return;
        const timeout = window.setTimeout(() => setJustSaved(false), 2500);
        return () => window.clearTimeout(timeout);
    }, [justSaved]);

    const issues = useMemo(() => getSlotIssues(draft), [draft]);
    const hasIssues = Object.keys(issues).length > 0;
    const dirty = serialize(draft) !== serialize(initialSlots);
    const weeklyMinutes = getWeeklyMinutes(draft);

    useEffect(() => {
        onDirtyChange?.(dirty);
    }, [dirty, onDirtyChange]);

    const daySlots = useMemo(
        () => sortSlots(draft.filter(slot => slot.weekday === activeDay)),
        [draft, activeDay]
    );

    const topicById = useMemo(() => {
        const map = new Map<string, Topic>();
        topics.forEach(topic => map.set(topic.id, topic));
        return map;
    }, [topics]);

    const minutesByTopic = useMemo(() => {
        const totals = new Map<string, number>();
        draft.forEach(slot => {
            if (!slot.topicId) return;
            totals.set(slot.topicId, (totals.get(slot.topicId) ?? 0) + slotDuration(slot));
        });
        return [...totals.entries()]
            .filter(([, minutes]) => minutes > 0)
            .sort((a, b) => b[1] - a[1]);
    }, [draft]);

    const updateSlot = (id: string, patch: Partial<PlannerSlot>) => {
        setDraft(prev => prev.map(slot => (slot.id === id ? { ...slot, ...patch } : slot)));
    };

    const removeSlot = (id: string) => {
        setDraft(prev => prev.filter(slot => slot.id !== id));
    };

    const addSlot = () => {
        const last = daySlots[daySlots.length - 1];
        const startMinutes = last && isValidTime(last.endTime) ? timeToMinutes(last.endTime) : 8 * 60;
        const endMinutes = Math.min(startMinutes + 60, 23 * 60 + 59);

        setDraft(prev => [
            ...prev,
            {
                id: crypto.randomUUID(),
                weekday: activeDay,
                startTime: minutesToTime(startMinutes),
                endTime: minutesToTime(endMinutes),
                topicId: '',
            },
        ]);
    };

    const copyDayTo = (target: number) => {
        setDraft(prev => [
            ...prev.filter(slot => slot.weekday !== target),
            ...daySlots.map(slot => ({ ...slot, id: crypto.randomUUID(), weekday: target })),
        ]);
        setCopyOpen(false);
        setActiveDay(target);
    };

    const clearDay = () => {
        setDraft(prev => prev.filter(slot => slot.weekday !== activeDay));
    };

    const handleSave = async () => {
        setSaveError(null);
        try {
            await onSave(draft);
            setJustSaved(true);
        } catch (err: any) {
            setSaveError(err?.response?.data?.message || 'Erro ao salvar cronograma');
        }
    };

    const handleDiscard = () => {
        setDraft(initialSlots);
        setSaveError(null);
    };

    return (
        <div className={styles.setup}>
            <div className={styles.summary}>
                <div className={styles.summaryTotal}>
                    <span className={styles.summaryValue}>{formatDuration(weeklyMinutes)}</span>
                    <span className={styles.summaryLabel}>por semana</span>
                </div>

                <div className={styles.topicChips}>
                    {minutesByTopic.length === 0 && (
                        <span className={styles.summaryHint}>
                            Adicione horários para ver a distribuição por tópico
                        </span>
                    )}
                    {minutesByTopic.map(([topicId, minutes]) => {
                        const topic = topicById.get(topicId);
                        if (!topic) return null;
                        return (
                            <span key={topicId} className={styles.topicChip}>
                                <span
                                    className={styles.topicDot}
                                    style={{ background: NOTEBOOK_COLORS[topic.notebookColor] }}
                                />
                                {topic.name} · {formatDuration(minutes)}
                            </span>
                        );
                    })}
                </div>
            </div>

            <div className={styles.tabs} role="tablist">
                {WEEKDAY_ORDER.map(day => {
                    const count = draft.filter(slot => slot.weekday === day).length;
                    return (
                        <button
                            key={day}
                            type="button"
                            role="tab"
                            aria-selected={activeDay === day}
                            className={`${styles.tab} ${activeDay === day ? styles.tabActive : ''}`}
                            onClick={() => {
                                setActiveDay(day);
                                setCopyOpen(false);
                            }}
                        >
                            {WEEKDAY_SHORT[day]}
                            {count > 0 && <span className={styles.tabBadge}>{count}</span>}
                        </button>
                    );
                })}
            </div>

            <div className={styles.dayPanel}>
                <div className={styles.dayHeader}>
                    <h3 className={styles.dayTitle}>{WEEKDAY_LONG[activeDay]}</h3>
                    <div className={styles.dayActions}>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setCopyOpen(open => !open)}
                            disabled={daySlots.length === 0}
                        >
                            Copiar para...
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={clearDay}
                            disabled={daySlots.length === 0}
                        >
                            Limpar dia
                        </Button>
                    </div>
                </div>

                {copyOpen && (
                    <div className={styles.copyRow}>
                        <span className={styles.copyLabel}>Substituir os horários de:</span>
                        {WEEKDAY_ORDER.filter(day => day !== activeDay).map(day => (
                            <button
                                key={day}
                                type="button"
                                className={styles.copyChip}
                                onClick={() => copyDayTo(day)}
                            >
                                {WEEKDAY_SHORT[day]}
                            </button>
                        ))}
                    </div>
                )}

                {daySlots.length === 0 && (
                    <div className={styles.emptyDay}>
                        Nenhum horário de estudo neste dia
                    </div>
                )}

                <div className={styles.slotList}>
                    {daySlots.map(slot => {
                        const topic = topicById.get(slot.topicId);
                        const issue = issues[slot.id];
                        return (
                            <div
                                key={slot.id}
                                className={`${styles.slotRow} ${issue ? styles.slotRowInvalid : ''}`}
                            >
                                <span
                                    className={styles.slotColor}
                                    style={{
                                        background: topic
                                            ? NOTEBOOK_COLORS[topic.notebookColor]
                                            : 'var(--surface-border-muted)',
                                    }}
                                />

                                <input
                                    type="time"
                                    step={300}
                                    className={styles.timeInput}
                                    value={slot.startTime}
                                    onChange={(e) => updateSlot(slot.id, { startTime: e.target.value })}
                                    aria-label="Início"
                                />
                                <span className={styles.timeSeparator}>até</span>
                                <input
                                    type="time"
                                    step={300}
                                    className={styles.timeInput}
                                    value={slot.endTime}
                                    onChange={(e) => updateSlot(slot.id, { endTime: e.target.value })}
                                    aria-label="Fim"
                                />

                                <select
                                    className={styles.topicSelect}
                                    value={slot.topicId}
                                    onChange={(e) => updateSlot(slot.id, { topicId: e.target.value })}
                                    aria-label="Tópico"
                                >
                                    <option value="">Selecione um tópico</option>
                                    {topics.map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>

                                <span className={styles.slotDuration}>
                                    {formatDuration(slotDuration(slot))}
                                </span>

                                <button
                                    type="button"
                                    className={styles.removeButton}
                                    onClick={() => removeSlot(slot.id)}
                                    title="Remover horário"
                                >
                                    <span className="material-icons">delete_outline</span>
                                </button>

                                {issue && <span className={styles.slotIssue}>{issue}</span>}
                            </div>
                        );
                    })}
                </div>

                <Button type="button" variant="secondary" onClick={addSlot}>
                    Adicionar horário
                </Button>
            </div>

            <div className={styles.footer}>
                <span className={styles.footerNote}>
                    {saveError
                        ? saveError
                        : justSaved
                            ? 'Cronograma salvo'
                            : 'As mudanças valem a partir de agora; o histórico dos dias anteriores é mantido.'}
                </span>
                <div className={styles.footerActions}>
                    <Button type="button" variant="ghost" onClick={handleDiscard} disabled={!dirty || saving}>
                        Descartar
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleSave}
                        disabled={!dirty || hasIssues || saving}
                    >
                        {saving ? 'Salvando...' : 'Salvar cronograma'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
