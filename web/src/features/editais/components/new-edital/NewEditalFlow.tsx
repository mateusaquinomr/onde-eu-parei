import { useEffect, useState } from 'react';
import { useTopics } from '@/features/topics/hooks/useTopics';
import { NewEditalModal } from './NewEditalModal';
import { ImportEditalModal } from '../import-edital/ImportEditalModal';
import type { Edital, EditalDraft } from '../../types/edital.types';
import type { EditableTopic } from '../../types/import-edital.types';

interface NewEditalFlowProps {
    isOpen: boolean;
    onClose: () => void;
    onCompleted: () => void;
    editalParaEditar?: Edital | null;
}

type View = 'new' | 'import';

export function NewEditalFlow({ isOpen, onClose, onCompleted, editalParaEditar }: NewEditalFlowProps) {
    const { createMultipleTopics } = useTopics();
    const [view, setView] = useState<View>('new');
    const [manualDraft, setManualDraft] = useState<EditalDraft | null>(null);
    const [manualTopics, setManualTopics] = useState<EditableTopic[]>([]);

    useEffect(() => {
        if (!isOpen) return;
        setView('new');
        setManualDraft(null);
        setManualTopics([]);
    }, [isOpen]);

    const reset = () => {
        setView('new');
        setManualDraft(null);
        setManualTopics([]);
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleOpenImport = () => {
        setManualDraft(null);
        setManualTopics([]);
        setView('import');
    };

    const handleManualContinue = (draft: EditalDraft) => {
        setManualDraft(draft);
        setView('import');
    };

    const handleBackToManual = (topicsDraft: EditableTopic[]) => {
        setManualTopics(topicsDraft);
        setView('new');
    };

    const handleImportTopics = async (topicsData: any[]) => {
        await createMultipleTopics(topicsData);
        reset();
        onCompleted();
        onClose();
    };

    const handleEditalSaved = () => {
        onCompleted();
    };

    return (
        <>
            <NewEditalModal
                isOpen={isOpen && view === 'new'}
                onClose={handleClose}
                onImportClick={handleOpenImport}
                onManualContinue={handleManualContinue}
                onEditalCreated={handleEditalSaved}
                editalParaEditar={editalParaEditar}
                initialDraft={manualDraft}
            />

            <ImportEditalModal
                isOpen={isOpen && view === 'import'}
                onClose={handleClose}
                onImport={handleImportTopics}
                onBack={() => setView('new')}
                manualDraft={manualDraft}
                initialTopics={manualTopics}
                onBackToManual={handleBackToManual}
            />
        </>
    );
}
