import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/components/ui/Button/Button';
import { useStudyMode } from '../../hooks/useStudyMode';
import styles from './StudyModeMenu.module.css';

export function StudyModeMenu() {
    const { mode, setMode, saving, error } = useStudyMode();
    const [showMenu, setShowMenu] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const target = mode === 'cycle' ? 'planner' : 'cycle';
    const targetName = target === 'planner' ? 'cronograma' : 'ciclo';
    const currentName = mode === 'cycle' ? 'ciclo' : 'cronograma';

    useEffect(() => {
        if (!showMenu) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setShowMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showMenu]);

    const handleConfirm = async () => {
        await setMode(target);
        setShowConfirm(false);
    };

    return (
        <>
            <div className={styles.menuContainer} ref={containerRef}>
                <Button
                    variant="ghost"
                    icon={<span className="material-icons">more_vert</span>}
                    onClick={() => setShowMenu(open => !open)}
                    aria-label="Mais opções"
                />

                {showMenu && (
                    <div className={styles.menuDropdown}>
                        <button
                            type="button"
                            className={styles.menuItem}
                            onClick={() => {
                                setShowMenu(false);
                                setShowConfirm(true);
                            }}
                        >
                            <span className="material-icons">
                                {target === 'planner' ? 'calendar_month' : 'donut_large'}
                            </span>
                            Alterar para {targetName}
                        </button>
                    </div>
                )}
            </div>

            {showConfirm && (
                <div className={styles.overlay} onClick={() => !saving && setShowConfirm(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3 className={styles.modalTitle}>Alterar para {targetName}?</h3>
                        <p className={styles.modalText}>
                            Seu {currentName} continua salvo e você pode voltar quando quiser.
                            O dashboard e esta página passam a mostrar o {targetName}.
                        </p>
                        {error && <p className={styles.modalError}>{error}</p>}
                        <div className={styles.modalButtons}>
                            <Button variant="ghost" onClick={() => setShowConfirm(false)} disabled={saving}>
                                Cancelar
                            </Button>
                            <Button variant="primary" onClick={handleConfirm} disabled={saving}>
                                {saving ? 'Alterando...' : `Alterar para ${targetName}`}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
