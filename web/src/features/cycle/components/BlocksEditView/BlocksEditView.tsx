import { useState, useEffect, type ReactNode } from 'react';
import {
    DndContext,
    PointerSensor,
    KeyboardSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent
} from '@dnd-kit/core';
import {
    SortableContext,
    useSortable,
    arrayMove,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import { Select } from '@/shared/components/ui/Form/Select';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import type { CycleBlock } from '../../types/cycle.types';
import styles from './BlocksEditView.module.css';

interface BlocksEditViewProps {
    blocks: CycleBlock[];

    onChange?: (blocks: CycleBlock[]) => void;
}

function SortableBlock({ id, children }: { id: string; children: ReactNode }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    return (
        <div
            ref={setNodeRef}
            className={`${styles.block} ${isDragging ? styles.dragging : ''}`}
            style={{
                transform: CSS.Translate.toString(transform),
                transition,
                position: 'relative',
                zIndex: isDragging ? 1 : 0
            }}
        >
            <span
                ref={setActivatorNodeRef}
                className={`material-icons ${styles.dragHandle}`}
                {...attributes}
                {...listeners}
            >
                drag_indicator
            </span>
            {children}
        </div>
    );
}

export function BlocksEditView({ blocks, onChange }: BlocksEditViewProps) {
    const [selectedTopic, setSelectedTopic] = useState('');
    const [localBlocks, setLocalBlocks] = useState(blocks);
    const isMobile = useMediaQuery('(max-width: 768px)');

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        setLocalBlocks(blocks);
    }, [blocks]);

    const applyChange = (updater: (prev: CycleBlock[]) => CycleBlock[]) => {
        setLocalBlocks(prev => {
            const updated = updater(prev);
            onChange?.(updated);
            return updated;
        });
    };

    const topicMinutes = localBlocks.reduce((acc, block) => {
        acc[block.topicName] = (acc[block.topicName] || 0) + block.minutes;
        return acc;
    }, {} as Record<string, number>);

    const topicOptions = [
        { label: 'Selecione um tópico', value: '' },
        ...Object.keys(topicMinutes).map(topicName => ({
            label: topicName,
            value: topicName
        }))
    ];

    const handleAddBlock = () => {
        if (!selectedTopic) return;

        const newBlock: CycleBlock = {
            id: `temp-${Date.now()}`,
            topicId: selectedTopic,
            topicName: selectedTopic,
            position: localBlocks.length,
            minutes: 60,
            originalMinutes: 60,
            completed: false
        };

        applyChange(prev => [...prev, newBlock]);
        setSelectedTopic('');
    };

    const handleRemoveBlock = (blockId: string) => {
        applyChange(prev => prev.filter(b => b.id !== blockId));
    };

    const handleMinutesChange = (blockId: string, minutes: number) => {
        const safeMinutes = Number.isFinite(minutes) && minutes > 0 ? Math.floor(minutes) : 1;
        applyChange(prev => prev.map(b =>
            b.id === blockId
                ? { ...b, minutes: safeMinutes, originalMinutes: safeMinutes }
                : b
        ));
    };

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;

        applyChange(prev => {
            const from = prev.findIndex(b => b.id === active.id);
            const to = prev.findIndex(b => b.id === over.id);
            return arrayMove(prev, from, to);
        });
    };

    return (
        <div className={styles.container}>
            <div className={styles.section}>
                <Text variant="label">Adicionar novo bloco</Text>
                <div className={styles.addBlock}>
                    <Select
                        value={selectedTopic}
                        onChange={setSelectedTopic}
                        options={topicOptions}
                    />
                    <Button
                        variant="primary"
                        icon={<span className="material-icons">add</span>}
                        onClick={handleAddBlock}
                        disabled={!selectedTopic}
                        aria-label="Adicionar bloco"
                    >
                        {isMobile ? undefined : 'Adicionar'}
                    </Button>
                </div>
            </div>

            <div className={styles.section}>
                <Text variant="label">Tópicos ({Object.keys(topicMinutes).length})</Text>
                <div className={styles.topicSummary}>
                    {Object.entries(topicMinutes).map(([topicName, minutes]) => (
                        <div key={topicName} className={styles.topicRow}>
                            <span className={styles.topicName}>{topicName}</span>
                            <span className={styles.topicMinutes}>{minutes}min</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <Text variant="label">Blocos existentes ({localBlocks.length})</Text>
                <p className={styles.dragHint}>Arraste pelo ícone para reordenar</p>
                <div className={styles.blocks}>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext items={localBlocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                            {localBlocks.map((block, index) => (
                                <SortableBlock key={block.id} id={block.id}>
                                    <span className={styles.position}>#{index + 1}</span>
                                    <span className={styles.topicName}>{block.topicName}</span>
                                    <input
                                        type="number"
                                        min={1}
                                        className={styles.minutesInput}
                                        value={block.minutes}
                                        onChange={(e) => handleMinutesChange(block.id, Number(e.target.value))}
                                    />
                                    <span className={styles.minutesLabel}>min</span>
                                    <Button
                                        variant="ghost"
                                        icon={<span>✕</span>}
                                        onClick={() => handleRemoveBlock(block.id)}
                                    />
                                </SortableBlock>
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>
            </div>
        </div>
    );
}