import { Button } from '@/shared/components/ui/Button/Button';
import { Modal } from '@/shared/components/ui/Modal/Modal';
import styles from './DiscardChangesModal.module.css';

interface DiscardChangesModalProps {
    isOpen: boolean;
    onKeepEditing: () => void;
    onDiscard: () => void;
}

export function DiscardChangesModal({ isOpen, onKeepEditing, onDiscard }: DiscardChangesModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onKeepEditing} title="Descartar alterações?" size="small">
            <div className={styles.body}>
                <p className={styles.text}>
                    Você tem alterações que ainda não foram salvas. Se sair agora, elas serão perdidas.
                </p>
                <div className={styles.actions}>
                    <Button variant="ghost" onClick={onDiscard}>
                        Descartar
                    </Button>
                    <Button variant="primary" onClick={onKeepEditing}>
                        Continuar editando
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
