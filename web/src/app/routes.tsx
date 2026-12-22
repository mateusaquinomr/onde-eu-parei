import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PrivateLayout } from '@/shared/components/layout/PrivateLayout/PrivateLayout';
import { PublicLayout } from '@/shared/components/layout/PublicLayout/PublicLayout';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { TopicsPage } from '@/features/topics/pages/TopicsPage';
import { TopicDetailPage } from '@/features/topics/pages/TopicDetailPage';
import { EditaisPage } from '@/features/editais/pages/EditaisPage';  // ← NOVO
import { PlanningPage } from '@/features/planner/pages/PlanningPage/PlanningPage';
import { PerformancePage } from '@/features/performance/pages/PerformancePage/PerformancePage';
import { ProfilePage } from '@/features/user/pages/ProfilePage/ProfilePage';
import { SettingsPage } from '@/features/user/pages/SettingsPage/SettingsPage';
import { HomePage } from '@/features/static/pages/HomePage';
import { AuthPage } from '@/features/auth/pages/AuthPage';
import { RegisterStep2 } from '@/features/auth/components/RegisterForm/RegisterStep2/RegisterStep2';
import { RegisterStep3 } from '@/features/auth/components/RegisterForm/RegisterStep3/RegisterStep3';

function AppRoutesContent() {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '1rem',
                    minHeight: '100vh',
                    background: 'var(--page-background)',
                    color: 'var(--text-body-secondary)',
                    fontSize: '1rem',
                    fontWeight: 500,
                }}
            >
                <span
                    style={{
                        width: 32,
                        height: 32,
                        border: '3px solid var(--surface-border-muted)',
                        borderTopColor: 'var(--color-primary)',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite',
                    }}
                />
                Carregando...
            </div>
        );
    }

    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route path="/" element={
                    isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/home" />
                } />
                <Route path="/home" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/register" element={<AuthPage />} />
                <Route path="/register/info" element={<RegisterStep2 />} />
                <Route path="/register/template" element={<RegisterStep3 />} />
            </Route>

            <Route element={<PrivateLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />

                <Route path="/editais" element={<EditaisPage />} />
                <Route path="/topics" element={<TopicsPage />} />
                <Route path="/topics/:id" element={<TopicDetailPage />} />

                <Route path="/cycle" element={<PlanningPage />} />
                <Route path="/performance" element={<PerformancePage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>
        </Routes>
    );
}

export function AppRoutes() {
    return <AppRoutesContent />;
}