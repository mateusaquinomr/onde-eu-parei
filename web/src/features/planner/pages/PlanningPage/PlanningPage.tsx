import { CyclePage } from '@/features/cycle/pages/CyclePage/CyclePage';
import { useStudyMode } from '../../hooks/useStudyMode';
import { PlannerPage } from '../PlannerPage/PlannerPage';

export function PlanningPage() {
    const { mode } = useStudyMode();

    return mode === 'planner' ? <PlannerPage /> : <CyclePage />;
}
