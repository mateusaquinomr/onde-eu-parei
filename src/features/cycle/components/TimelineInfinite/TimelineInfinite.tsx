import { useRef, useEffect, useCallback } from 'react';
import { Text } from '@/shared/components/ui/Text/Text';
import type { CycleBlock } from '../../types/cycle.types';
import styles from './TimelineInfinite.module.css';

interface TimelineInfiniteProps {
    blocks: CycleBlock[];
    activeBlockId?: string;
    onBlockSelect?: (blockId: string) => void;
}

export function TimelineInfinite({
    blocks,
    activeBlockId,
    onBlockSelect
}: TimelineInfiniteProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
    const hasCenteredRef = useRef(false);

    const isProgrammaticScrollRef = useRef(false);
    const programmaticTimeoutRef = useRef<number | null>(null);

    const isUserInteractingRef = useRef(false);
    const interactionTimeoutRef = useRef<number | null>(null);

    const markUserInteraction = useCallback(() => {
        isUserInteractingRef.current = true;
        if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
        interactionTimeoutRef.current = window.setTimeout(() => {
            isUserInteractingRef.current = false;
        }, 600);
    }, []);

    const scrollToActiveBlock = useCallback((behavior: ScrollBehavior) => {
        const container = containerRef.current;
        const item = activeBlockId ? itemRefs.current.get(activeBlockId) : undefined;
        if (!container || !item) return;

        const targetScrollTop = item.offsetTop - container.clientHeight / 2 + item.clientHeight / 2;

        isProgrammaticScrollRef.current = true;
        container.scrollTo({ top: Math.max(0, targetScrollTop), behavior });

        if (programmaticTimeoutRef.current) clearTimeout(programmaticTimeoutRef.current);
        programmaticTimeoutRef.current = window.setTimeout(() => {
            isProgrammaticScrollRef.current = false;
            programmaticTimeoutRef.current = null;
        }, 500);
    }, [activeBlockId]);

    useEffect(() => {
        if (blocks.length === 0) return;

        const behavior: ScrollBehavior = hasCenteredRef.current ? 'smooth' : 'auto';
        hasCenteredRef.current = true;
        scrollToActiveBlock(behavior);
    }, [activeBlockId, blocks.length, scrollToActiveBlock]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        container.addEventListener('wheel', markUserInteraction, { passive: true });
        container.addEventListener('touchstart', markUserInteraction, { passive: true });
        container.addEventListener('touchmove', markUserInteraction, { passive: true });
        container.addEventListener('pointerdown', markUserInteraction);

        return () => {
            container.removeEventListener('wheel', markUserInteraction);
            container.removeEventListener('touchstart', markUserInteraction);
            container.removeEventListener('touchmove', markUserInteraction);
            container.removeEventListener('pointerdown', markUserInteraction);
        };
    }, [markUserInteraction]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || blocks.length === 0) return;

        let detectTimeout: number | null = null;

        const detectCenterBlock = () => {
            if (isProgrammaticScrollRef.current) return;
            if (!isUserInteractingRef.current) return;

            const containerRect = container.getBoundingClientRect();
            const containerCenter = containerRect.top + containerRect.height / 2;

            let closestId: string | null = null;
            let closestDistance = Infinity;

            itemRefs.current.forEach((item, id) => {
                const rect = item.getBoundingClientRect();
                const distance = Math.abs(rect.top + rect.height / 2 - containerCenter);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestId = id;
                }
            });

            if (closestId && closestId !== activeBlockId) {
                onBlockSelect?.(closestId);
            }
        };

        const throttledDetect = () => {
            if (detectTimeout) clearTimeout(detectTimeout);
            detectTimeout = window.setTimeout(detectCenterBlock, 100);
        };

        container.addEventListener('scroll', throttledDetect);

        return () => {
            container.removeEventListener('scroll', throttledDetect);
            if (detectTimeout) clearTimeout(detectTimeout);
        };
    }, [blocks.length, activeBlockId, onBlockSelect]);

    useEffect(() => {
        return () => {
            if (interactionTimeoutRef.current) clearTimeout(interactionTimeoutRef.current);
            if (programmaticTimeoutRef.current) clearTimeout(programmaticTimeoutRef.current);
        };
    }, []);

    return (
        <div className={styles.container}>
            <div className={styles.scrollContainer} ref={containerRef}>
                <div className={styles.timeline}>
                    {blocks.map((block, index) => {
                        const isActive = block.id === activeBlockId;
                        const isCompleted = block.completed;
                        const currentContent = block.currentContent || "Clique para começar";

                        return (
                            <div
                                key={block.id}
                                ref={(element) => {
                                    if (element) {
                                        itemRefs.current.set(block.id, element);
                                    } else {
                                        itemRefs.current.delete(block.id);
                                    }
                                }}
                                className={`${styles.timelineItem} ${isActive ? styles.active : ''}`}
                                onClick={() => onBlockSelect?.(block.id)}
                            >
                                <div className={styles.lineContainer}>
                                    <div className={styles.line} />
                                    <div className={`${styles.dot} ${isActive ? styles.activeDot : ''} ${isCompleted ? styles.completedDot : ''}`} />
                                </div>

                                <div className={`${styles.card} ${isActive ? styles.activeCard : ''} ${isCompleted ? styles.completedCard : ''}`}>
                                    <div className={styles.leftSide}>
                                        <div className={styles.titleRow}>
                                            <span className={`${styles.position} ${isActive ? styles.activePosition : ''}`}>
                                                {index + 1}
                                            </span>
                                            <Text variant="body" className={styles.topicName}>
                                                {block.topicName}
                                            </Text>
                                        </div>
                                        <div className={styles.lastContent}>
                                            <span className={styles.lastContentLabel}>Você parou:</span>
                                            <span className={styles.lastContentText}>{currentContent}</span>
                                        </div>
                                    </div>

                                    <div className={styles.rightSide}>
                                        {isCompleted ? (
                                            <div className={styles.completedBadge}>
                                                <span className="material-icons">check_circle</span>
                                                Concluído
                                            </div>
                                        ) : (
                                            <div className={styles.timeInfo}>
                                                <span className="material-icons">timer</span>
                                                <span className={styles.minutes}>{block.minutes}min</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
