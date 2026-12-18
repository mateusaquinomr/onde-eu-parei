import { useState } from 'react';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import { Input } from '@/shared/components/ui/Form/Input';
import { Modal } from '@/shared/components/ui/Modal/Modal';
import type { Topic } from '../../../topics/types/topic.types';
import type { CycleConfig, CycleRule } from '../../types/cycle.types';
import { TopicSelector } from '../TopicSelector/TopicSelector';
import styles from './CreateCycleModal.module.css';

interface CreateCycleModalProps {
    isOpen: boolean;
    onClose: () => void;
    topics: Topic[];
    config: CycleConfig;
    currentStep?: number;
    onNext?: () => void;
    onPrev?: () => void;
    onUpdateConfig: (updates: Partial<CycleConfig>) => void;
    onAddRule?: (rule: Omit<CycleRule, 'id'>) => void;
    onRemoveRule?: (ruleId: string) => void;
    onSelectTopics: (topicIds: string[]) => void;
    onGenerate: () => void;
}

export function CreateCycleModal({
    isOpen,
    onClose,
    topics,
    config,
    onUpdateConfig,
    onSelectTopics,
    onGenerate
}: CreateCycleModalProps) {
    const [minutesPerTopic, setMinutesPerTopic] = useState(config.minutesPerTopic.toString());
    const [minMinutesPerTopic, setMinMinutesPerTopic] = useState(config.minMinutesPerTopic.toString());

    const handleGenerate = () => {
        const max = parseFloat(minutesPerTopic);
        const min = parseFloat(minMinutesPerTopic);

        if (isNaN(max) || isNaN(min) || min > max) {
            alert('Valores inválidos');
            return;
        }

        onUpdateConfig({ minutesPerTopic: max, minMinutesPerTopic: min });
        onGenerate();
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="large" title="Criar Ciclo de Estudo">
            <div className={styles.container}>
                <div className={styles.section}>
                    <Text variant="label">Tempo por tópico</Text>
                    <div className={styles.hoursRow}>
                        <div className={styles.hoursField}>
                            <Text variant="caption">Máximo (minutos)</Text>
                            <Input
                                type="number"
                                value={minutesPerTopic}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinutesPerTopic(e.target.value)}
                                placeholder="Ex: 240"
                                min="0"
                                step="15"
                            />
                        </div>
                        <div className={styles.hoursField}>
                            <Text variant="caption">Mínimo (minutos)</Text>
                            <Input
                                type="number"
                                value={minMinutesPerTopic}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinMinutesPerTopic(e.target.value)}
                                placeholder="Ex: 60"
                                min="0"
                                step="15"
                            />
                        </div>
                    </div>
                </div>

                <div className={styles.section}>
                    <TopicSelector
                        topics={topics}
                        selectedTopics={config.selectedTopics}
                        onSelect={onSelectTopics}
                    />
                </div>

                <div className={styles.actions}>
                    <Button variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>

                    <Button variant="primary" onClick={handleGenerate}>
                        Gerar Ciclo
                    </Button>
                </div>
            </div>
        </Modal>
    );
}