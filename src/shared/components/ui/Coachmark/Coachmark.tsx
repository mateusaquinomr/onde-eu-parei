import { useState, type ReactNode } from 'react';
import styles from './Coachmark.module.css';

interface CoachmarkProps {
    id: string;
    message: string;
    children: ReactNode;
}

const storageKey = (id: string) => `coachmark:${id}`;

const wasSeen = (id: string): boolean => {
    try {
        return localStorage.getItem(storageKey(id)) === '1';
    } catch {
        return false;
    }
};

const markSeen = (id: string) => {
    try {
        localStorage.setItem(storageKey(id), '1');
    } catch {
        return;
    }
};

export function Coachmark({ id, message, children }: CoachmarkProps) {
    const [visible, setVisible] = useState(() => !wasSeen(id));

    const dismiss = () => {
        markSeen(id);
        setVisible(false);
    };

    return (
        <span className={styles.wrapper} onClickCapture={visible ? dismiss : undefined}>
            {children}

            {visible && (
                <span className={styles.bubble} role="status">
                    <span className={styles.message}>{message}</span>
                    <button
                        type="button"
                        className={styles.dismiss}
                        onClick={(event) => {
                            event.stopPropagation();
                            dismiss();
                        }}
                    >
                        Entendi
                    </button>
                </span>
            )}
        </span>
    );
}
