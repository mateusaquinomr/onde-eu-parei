import { Button } from '@/shared/components/ui/Button/Button';
import styles from './SetupReminderBanner.module.css';

interface SetupReminderBannerProps {
    hasTopics: boolean;
    scheduleKind: 'planner' | 'cycle';
    onContinue: () => void;
}

export function SetupReminderBanner({ hasTopics, scheduleKind, onContinue }: SetupReminderBannerProps) {
    const description = !hasTopics
        ? 'Adicione o que você vai estudar para começar.'
        : scheduleKind === 'planner'
            ? 'Falta montar seu cronograma para começar a estudar.'
            : 'Falta montar seu ciclo de estudo para começar a estudar.';

    return (
        <div className={styles.banner} role="status">
            <span className={`material-icons ${styles.icon}`} aria-hidden="true">checklist</span>

            <div className={styles.body}>
                <p className={styles.title}>Finalize sua configuração</p>
                <p className={styles.description}>{description}</p>
            </div>

            <Button variant="secondary" onClick={onContinue}>
                Continuar
            </Button>
        </div>
    );
}
