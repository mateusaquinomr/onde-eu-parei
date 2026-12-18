import { useState, useEffect } from 'react';
import { Button } from '@/shared/components/ui/Button/Button';
import { ImportEditalEditor } from './ImportEditalEditor';
import { editaisService } from '../../services/editaisService';
import {
    EDITAL_TEMPLATES,
    buildEditableTopics,
    type EditalTemplate
} from '../../data/templates/templatesRegistry';
import { parseDateInputAsUTC } from '../../utils/parseDateInputAsUTC';
import type { EditalDraft } from '../../types/edital.types';
import type { EditableTopic } from '../../types/import-edital.types';
import styles from './ImportEditalModal.module.css';

interface ImportEditalModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (topics: any[]) => void | Promise<void>;
    onBack?: () => void;
    manualDraft?: EditalDraft | null;
    initialTopics?: EditableTopic[];
    onBackToManual?: (topics: EditableTopic[]) => void;
}

type Step = 'template' | 'editor';

export function ImportEditalModal({
    isOpen,
    onClose,
    onImport,
    onBack,
    manualDraft,
    initialTopics,
    onBackToManual
}: ImportEditalModalProps) {
    const [step, setStep] = useState<Step>('template');
    const [selectedTemplate, setSelectedTemplate] = useState<EditalTemplate | null>(null);
    const [topics, setTopics] = useState<EditableTopic[]>([]);
    const [isImporting, setIsImporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isManual = !!manualDraft;

    useEffect(() => {
        if (!isOpen) return;

        setError(null);
        setSelectedTemplate(null);

        if (manualDraft) {
            setTopics(initialTopics ?? []);
            setStep('editor');
        } else {
            setTopics([]);
            setStep('template');
        }
    }, [isOpen, manualDraft]);

    if (!isOpen) return null;

    const hasBlankName = topics.some(topic => !topic.name.trim());
    const canSave = topics.length > 0 && !hasBlankName && !isImporting;

    const handleSelectTemplate = (template: EditalTemplate) => {
        setSelectedTemplate(template);
        setTopics(buildEditableTopics(template));
        setError(null);
        setStep('editor');
    };

    const handleImport = async () => {
        const meta = selectedTemplate
            ? {
                nome: selectedTemplate.nome,
                banca: selectedTemplate.banca,
                dataProva: new Date(selectedTemplate.dataProva),
                local: selectedTemplate.local
            }
            : manualDraft
                ? {
                    nome: manualDraft.nome,
                    banca: manualDraft.banca,
                    dataProva: parseDateInputAsUTC(manualDraft.dataProva),
                    local: manualDraft.local
                }
                : null;

        if (!meta || !canSave) return;

        setIsImporting(true);
        setError(null);

        try {
            const existentes = await editaisService.getAll();
            const edital =
                existentes.find(e => e.nome === meta.nome) ??
                (await editaisService.create(meta));

            const topicsToImport = topics.map(topic => ({
                name: topic.name,
                notebookColor: topic.notebookColor,
                difficulty: topic.difficulty,
                editalId: edital.id,
                tags: [],
                contents: topic.contents.map(content => ({
                    title: content.title,
                    importance: content.importance
                }))
            }));

            await onImport(topicsToImport);
            handleClose();
        } catch (err) {
            console.error('Erro ao criar/verificar edital:', err);
            setError('Não foi possível criar o edital. Tente novamente.');
        } finally {
            setIsImporting(false);
        }
    };

    const handleClose = () => {
        setStep('template');
        setSelectedTemplate(null);
        setTopics([]);
        setError(null);
        onClose();
    };

    const handleBackFromEditor = () => {
        if (isManual) {
            onBackToManual?.(topics);
            return;
        }
        setStep('template');
    };

    if (step === 'template') {
        return (
            <div className={styles.overlay} onClick={handleClose}>
                <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.header}>
                        <h2 className={styles.title}>Importar edital</h2>
                        <button className={styles.closeButton} onClick={handleClose}>
                            <span className="material-icons">close</span>
                        </button>
                    </div>

                    <div className={styles.content}>
                        <div className={styles.templatesGrid}>
                            {EDITAL_TEMPLATES.map(template => (
                                <button
                                    key={template.id}
                                    className={styles.templateCard}
                                    onClick={() => handleSelectTemplate(template)}
                                >
                                    <h3 className={styles.templateTitle}>{template.title}</h3>
                                    <p className={styles.templateDescription}>
                                        {template.description}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <div className={styles.footerSecondary}>
                            {onBack && (
                                <Button variant="ghost" onClick={onBack}>
                                    <span className="material-icons">arrow_back</span>
                                    Voltar
                                </Button>
                            )}
                            <Button variant="ghost" onClick={handleClose}>
                                Cancelar
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.overlay} onClick={handleClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>
                        {isManual
                            ? `Novo edital - ${manualDraft?.nome}`
                            : `Importar tópicos - ${selectedTemplate?.title}`}
                    </h2>
                    <button className={styles.closeButton} onClick={handleClose}>
                        <span className="material-icons">close</span>
                    </button>
                </div>

                <div className={styles.content}>
                    <ImportEditalEditor
                        topics={topics}
                        onChange={setTopics}
                        emptyMessage={isManual ? 'Adicione ao menos um tópico para criar o edital' : undefined}
                    />
                </div>

                <div className={styles.footer}>
                    {error && <span className={styles.errorText}>{error}</span>}
                    {!error && hasBlankName && (
                        <span className={styles.hintText}>Dê um nome a todos os tópicos</span>
                    )}
                    <div className={styles.footerSecondary}>
                        <Button variant="ghost" onClick={handleBackFromEditor} disabled={isImporting}>
                            <span className="material-icons">arrow_back</span>
                            Voltar
                        </Button>
                        {/* <Button variant="ghost" onClick={handleClose} disabled={isImporting}>
                            Cancelar
                        </Button> */}
                    </div>

                    <Button
                        variant="primary"
                        onClick={handleImport}
                        disabled={!canSave}
                    >
                        {isImporting
                            ? (isManual ? 'Criando...' : 'Importando...')
                            : (isManual ? 'Criar edital' : `Importar ${topics.length} tópico(s)`)}
                    </Button>
                </div>
            </div>
        </div>
    );
}
