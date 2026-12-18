import { Text } from '@/shared/components/ui/Text/Text';
import { CircularProgress } from '@/features/topics/components/CircularProgress/CircularProgress';
import { formatDuration, formatWeekRange, type WeekDay } from '../../utils/plannerUtils';
import styles from './PlannerProgressCard.module.css';

interface PlannerProgressCardProps {
    weekStart: string;
    days: WeekDay[];
}

export function PlannerProgressCard({ weekStart, days }: PlannerProgressCardProps) {
    const items = days.flatMap(day => day.items);

    const plannedMinutes = items.reduce((sum, item) => sum + item.plannedMinutes, 0);
    const studiedMinutes = items.reduce(
        (sum, item) => sum + Math.min(item.studiedMinutes, item.plannedMinutes),
        0
    );
    const totalStudied = items.reduce((sum, item) => sum + item.studiedMinutes, 0);
    const doneCount = items.filter(item => item.completed).length;

    const plannedDays = days.filter(day => day.items.length > 0);
    const studiedDays = plannedDays.filter(day =>
        day.items.some(item => item.studiedMinutes > 0 || item.completed)
    ).length;

    const progress = plannedMinutes > 0
        ? Math.min(100, Math.round((studiedMinutes / plannedMinutes) * 100))
        : 0;

    return (
        <div className={styles.card}>
            <div className={styles.progressSection}>
                <CircularProgress
                    progress={progress}
                    completed={studiedMinutes}
                    total={plannedMinutes}
                    size={120}
                    strokeWidth={8}
                />
                <div className={styles.timeInfo}>
                    <div className={styles.timeItem}>
                        <Text variant="caption">Semana</Text>
                        <Text variant="cardTitle" className={styles.weekValue}>
                            {formatWeekRange(weekStart)}
                        </Text>
                    </div>
                    <div className={styles.timeDivider}>|</div>
                    <div className={styles.timeItem}>
                        <Text variant="caption">Meta</Text>
                        <Text variant="cardTitle" className={styles.timeValue}>
                            {formatDuration(plannedMinutes)}
                        </Text>
                    </div>
                </div>
            </div>

            <div className={styles.statsGrid}>
                <div className={styles.statItem}>
                    <div className={styles.statLabel}>
                        <span className="material-icons">task_alt</span>
                        <Text variant="caption">Horários concluídos</Text>
                    </div>
                    <Text variant="body" className={styles.statValue}>
                        {doneCount}/{items.length}
                    </Text>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statLabel}>
                        <span className="material-icons">event_available</span>
                        <Text variant="caption">Dias com estudo</Text>
                    </div>
                    <Text variant="body" className={styles.statValue}>
                        {studiedDays}/{plannedDays.length}
                    </Text>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statLabel}>
                        <span className="material-icons">schedule</span>
                        <Text variant="caption">Estudado na semana</Text>
                    </div>
                    <Text variant="body" className={styles.statValue}>
                        {formatDuration(totalStudied)}
                    </Text>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statLabel}>
                        <span className="material-icons">hourglass_bottom</span>
                        <Text variant="caption">Falta na semana</Text>
                    </div>
                    <Text variant="body" className={styles.statValue}>
                        {formatDuration(Math.max(0, plannedMinutes - studiedMinutes))}
                    </Text>
                </div>
            </div>
        </div>
    );
}
