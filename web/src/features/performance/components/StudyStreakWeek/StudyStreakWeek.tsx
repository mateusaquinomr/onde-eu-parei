import { Widget } from '@/features/dashboard/components/Widget/Widget';
import { useStudyWeek } from '../../hooks/useStudyWeek';
import styles from './StudyStreakWeek.module.css';

export function StudyStreakWeek() {
    const { days, studiedCount, loading } = useStudyWeek();

    return (
        <Widget title="Consistência">
            <div className={`${styles.container} ${loading ? styles.loading : ''}`}>
                <div className={styles.week}>
                    {days.map(day => (
                        <div
                            key={day.date}
                            className={`${styles.day} ${day.isToday ? styles.today : ''} ${day.isFuture ? styles.future : ''}`}
                        >
                            <span className={styles.label}>{day.label}</span>
                            <span
                                className={`${styles.circle} ${day.studied ? styles.studied : ''}`}
                                title={day.studied ? 'Estudou' : 'Sem estudo'}
                            >
                                {day.studied && <span className="material-icons">check</span>}
                            </span>
                        </div>
                    ))}
                </div>

                <span className={styles.caption}>{studiedCount} de 7 dias estudados</span>
            </div>
        </Widget>
    );
}
