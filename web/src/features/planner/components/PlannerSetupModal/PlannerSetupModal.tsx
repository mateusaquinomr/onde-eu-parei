import { useEffect } from 'react';
import type { Topic } from '@/features/topics/types/topic.types';
import type { PlannerSlot } from '../../types/planner.types';
import { PlannerSetup } from '../PlannerSetup/PlannerSetup';
import styles from './PlannerSetupModal.module.css';

interface PlannerSetupModalProps {
    isOpen: boolean;
    onClose: () => void;
    topics: Topic[];
    initialSlots: PlannerSlot[];
    saving: boolean;
    onSave: (slots: PlannerSlot[]) => Promise<unknown>;
}

export function PlannerSetupModal({
    isOpen,
    onClose,
    topics,
    initialSlots,
    saving,
    onSave,
}: PlannerSetupModalProps) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleSave = async (slots: PlannerSlot[]) => {
        await onSave(slots);
        onClose();
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal} role="dialog" aria-modal="true">
                <div className={styles.header}>
                    <h2 className={styles.title}>Configurar cronograma</h2>
                    <button type="button" className={styles.closeButton} onClick={onClose} title="Fechar">
                        <span className="material-icons">close</span>
                    </button>
                </div>

                <div className={styles.body}>
                    <PlannerSetup
                        topics={topics}
                        initialSlots={initialSlots}
                        saving={saving}
                        onSave={handleSave}
                    />
                </div>
            </div>
        </div>
    );
}
