import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/ui/Button/Button';
import { Modal } from '@/shared/components/ui/Modal/Modal';
import styles from './GettingStarted.module.css';

type ScheduleKind = 'planner' | 'cycle';

interface GettingStartedProps {
    scheduleKind: ScheduleKind;
    hasTopics: boolean;
    hasSchedule: boolean;
    onAddTopics: () => void;
    onConfigureSchedule: () => void;
    ready?: boolean;
    onFinish?: () => void;
    onSkip?: () => void;
}

interface StepItem {
    id: string;
    title: string;
    description: string;
    done: boolean;
    locked: boolean;
    onClick: () => void;
}

const SCHEDULE_COPY: Record<ScheduleKind, { title: string; description: string; areaName: string }> = {
    planner: {
        title: 'Monte seu cronograma',
        description: 'Escolha os dias e horários de estudo da semana',
        areaName: 'Cronograma'
    },
    cycle: {
        title: 'Monte seu ciclo de estudo',
        description: 'Defina os blocos e o tempo de cada um',
        areaName: 'Ciclo'
    }
};

export function GettingStarted({
    scheduleKind,
    hasTopics,
    hasSchedule,
    onAddTopics,
    onConfigureSchedule,
    ready = false,
    onFinish,
    onSkip
}: GettingStartedProps) {
    const [isSkipOpen, setIsSkipOpen] = useState(false);
    const { user } = useAuth();
    const firstName = user?.name?.trim().split(' ')[0] || user?.username || 'estudante';
    const copy = SCHEDULE_COPY[scheduleKind];

    const steps: StepItem[] = [
        {
            id: 'content',
            title: 'Adicione o que você vai estudar',
            description: hasTopics
                ? 'Conteúdo adicionado'
                : 'Importe um edital pronto ou crie o seu',
            done: hasTopics,
            locked: false,
            onClick: onAddTopics
        },
        {
            id: 'schedule',
            title: copy.title,
            description: hasSchedule
                ? 'Configurado'
                : hasTopics
                    ? copy.description
                    : 'Disponível depois de adicionar o que você vai estudar',
            done: hasSchedule,
            locked: !hasTopics,
            onClick: onConfigureSchedule
        }
    ];

    const completed = steps.filter(step => step.done).length;
    const currentId = steps.find(step => !step.done && !step.locked)?.id;

    return (
        <section className={styles.wrapper} aria-labelledby="getting-started-title">
            <header className={styles.header}>
                <h1 id="getting-started-title" className={styles.greeting}>
                    {ready ? `Tudo pronto, ${firstName}!` : `Oi, ${firstName}`}
                </h1>
                <p className={styles.subtitle}>
                    {ready
                        ? 'Seu estudo está configurado. Que tal começar agora?'
                        : 'Vamos preparar o seu estudo em dois passos rápidos.'}
                </p>
                <p className={styles.hint}>
                    Você pode alterar tudo isso depois em Editais e {copy.areaName}.
                </p>
            </header>

            <div className={styles.listBlock}>
                <p className={styles.progress}>{completed} de {steps.length} passos concluídos</p>

                <ol className={styles.steps}>
                    {steps.map(step => {
                        const isCurrent = step.id === currentId;
                        const stateClass = step.done
                            ? styles.done
                            : step.locked
                                ? styles.locked
                                : isCurrent
                                    ? styles.current
                                    : '';

                        return (
                            <li key={step.id}>
                                <button
                                    type="button"
                                    className={`${styles.step} ${stateClass}`}
                                    onClick={step.onClick}
                                    disabled={step.locked}
                                >
                                    <span className={styles.marker} aria-hidden="true">
                                        {step.done && <span className="material-icons">check</span>}
                                    </span>

                                    <span className={styles.text}>
                                        <span className={styles.stepTitle}>{step.title}</span>
                                        <span className={styles.stepDescription}>{step.description}</span>
                                    </span>

                                    <span className={`material-icons ${styles.chevron}`} aria-hidden="true">
                                        chevron_right
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>

            <div className={styles.actions}>
                {ready ? (
                    <Button variant="primary" onClick={onFinish}>
                        Começar a estudar
                    </Button>
                ) : (
                    onSkip && (
                        <Button variant="ghost" onClick={() => setIsSkipOpen(true)}>
                            Fazer depois
                        </Button>
                    )
                )}
            </div>

            <Modal
                isOpen={isSkipOpen}
                onClose={() => setIsSkipOpen(false)}
                title="Deixar para depois?"
                size="small"
            >
                <div className={styles.skipBody}>
                    <p className={styles.skipText}>
                        Sem edital e {scheduleKind === 'planner' ? 'cronograma' : 'ciclo'} você não consegue iniciar sessões de estudo nem ver revisões.
                        Você pode configurar depois em Editais e {copy.areaName}.
                    </p>
                    <div className={styles.skipActions}>
                        <Button variant="ghost" onClick={() => { setIsSkipOpen(false); onSkip?.(); }}>
                            Fazer depois
                        </Button>
                        <Button variant="primary" onClick={() => setIsSkipOpen(false)}>
                            Continuar configurando
                        </Button>
                    </div>
                </div>
            </Modal>
        </section>
    );
}
