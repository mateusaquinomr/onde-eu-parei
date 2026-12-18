import { Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button/Button';
import { Text } from '@/shared/components/ui/Text/Text';
import Logo from '@/assets/branding/logo.svg?react';
import styles from './PublicHeader.module.css';

export const PublicHeader = () => {
    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <Link to="/" className={styles.logo}>
                    <Logo className={styles.logoImage} aria-label="OndeEuParei?" role="img" />
                    <Text variant="cardTitle" className={styles.logoText}>
                        OndeEuParei?
                    </Text>
                </Link>

                <div className={styles.actions}>
                    <Link to="/login" className={styles.entrar}>
                        <button className={styles.login}>Entrar</button>
                    </Link>
                    <Link to="/register">
                        <button className={styles.register}>Cadastre-se grátis</button>
                    </Link>
                </div>
            </div>
        </header>
    );
};