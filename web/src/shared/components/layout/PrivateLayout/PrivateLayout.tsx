import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TopNavbar } from '@/shared/components/navigation/TopNavBar/TopNavbar';
import { Sidebar } from '@/shared/components/navigation/SideBar/Sidebar';
import styles from './PrivateLayout.module.css';

export const PrivateLayout = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className={styles.loading}>
                <span className={styles.loadingSpinner} />
                <span>Carregando...</span>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className={styles.layout}>
            <div className={styles.topNavbar}>
                <TopNavbar />
            </div>

            <div className={styles.sidebar}>
                <Sidebar />
            </div>

            <main className={styles.main}>
                <Outlet />
            </main>
        </div>
    );
};