import { Button } from '@/shared/components/ui/Button/Button';
import styles from './ImportFailedBanner.module.css';

interface ImportFailedBannerProps {
    templateTitle: string;
    onImport: () => void;
    onDismiss: () => void;
}

export function ImportFailedBanner({ templateTitle, onImport, onDismiss }: ImportFailedBannerProps) {
    return (
        <div className={styles.banner} role="alert">
            <span className={`material-icons ${styles.icon}`}>warning</span>

            <div className={styles.body}>
                <p className={styles.title}>Sua conta foi criada, mas o edital não foi importado</p>
                <p className={styles.description}>
                    Algo deu errado ao importar o edital {templateTitle}. Você pode tentar de novo agora, sem perder nada.
                </p>
                <div className={styles.actions}>
                    <Button variant="secondary" onClick={onImport}>
                        Importar edital
                    </Button>
                    <Button variant="ghost" onClick={onDismiss}>
                        Agora não
                    </Button>
                </div>
            </div>

            <button className={styles.closeButton} onClick={onDismiss} aria-label="Fechar aviso">
                <span className="material-icons">close</span>
            </button>
        </div>
    );
}
