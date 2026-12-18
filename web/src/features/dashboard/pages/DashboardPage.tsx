import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImportFailedBanner } from '../components/ImportFailedBanner/ImportFailedBanner';
import { CycleDashboard } from '../components/CycleDashboard/CycleDashboard';
import { PlannerDashboard } from '../components/PlannerDashboard/PlannerDashboard';
import { useStudyMode } from '@/features/planner/hooks/useStudyMode';

export const DashboardPage = () => {
    const navigate = useNavigate();
    const { mode } = useStudyMode();

    const [importFailedTitle, setImportFailedTitle] = useState<string | null>(() => {
        try {
            return sessionStorage.getItem('import_failed');
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            sessionStorage.removeItem('import_failed');
        } catch {
            return;
        }
    }, []);

    const banner = importFailedTitle ? (
        <ImportFailedBanner
            templateTitle={importFailedTitle}
            onImport={() => navigate('/editais')}
            onDismiss={() => setImportFailedTitle(null)}
        />
    ) : null;

    return mode === 'planner'
        ? <PlannerDashboard banner={banner} />
        : <CycleDashboard banner={banner} />;
};
