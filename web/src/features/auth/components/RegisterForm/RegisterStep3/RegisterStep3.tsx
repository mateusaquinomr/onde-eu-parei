import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Text } from '@/shared/components/ui/Text/Text';
import { Button } from '@/shared/components/ui/Button/Button';
import { Input } from '@/shared/components/ui/Form/Input';
import { ImportEditalEditor } from '@/features/editais/components/import-edital/ImportEditalEditor';
import { editaisService } from '@/features/editais/services/editaisService';
import { topicsService } from '@/features/topics/services/topicsService';
import {
    buildEditableTopics,
    getTemplateById,
    getTemplatesByCategory,
    type EditalTemplate
} from '@/features/editais/data/templates/templatesRegistry';
import type { StudyMode } from '@/features/user/types/user.types';
import type { EditableTopic } from '@/features/editais/types/import-edital.types';
import { authService } from '../../../services/auth.service';
import { useAuth } from '../../../hooks/useAuth';
import type { AuthResponse } from '../../../types/auth.types';
import styles from './RegisterStep3.module.css';

type View = 'choose' | 'concursos' | 'editor' | 'mode';

const normalize = (value: string) =>
    value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function RegisterStep3() {
    const navigate = useNavigate();
    const { updateAuthUser } = useAuth();

    const [view, setView] = useState<View>('choose');
    const [selectedTemplate, setSelectedTemplate] = useState<EditalTemplate | null>(null);
    const [topics, setTopics] = useState<EditableTopic[]>([]);
    const [search, setSearch] = useState('');
    const [studyMode, setStudyMode] = useState<StudyMode>('cycle');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const data = authService.getRegistrationData();
        if (!data.email || !data.password || !data.name || !data.username) {
            navigate('/register');
        }
    }, [navigate]);

    const concursos = getTemplatesByCategory('concurso');
    const filteredConcursos = concursos.filter(template =>
        normalize(`${template.title} ${template.nome} ${template.banca} ${template.description}`)
            .includes(normalize(search.trim()))
    );

    const openEditor = (template: EditalTemplate | undefined) => {
        if (!template) return;
        setSelectedTemplate(template);
        setTopics(buildEditableTopics(template));
        setError(null);
        setView('editor');
    };

    const handleBack = () => {
        setError(null);

        if (view === 'mode') {
            setView(selectedTemplate ? 'editor' : 'choose');
            return;
        }

        if (view === 'editor') {
            setView(selectedTemplate?.category === 'enem' ? 'choose' : 'concursos');
            return;
        }

        if (view === 'concursos') {
            setSearch('');
            setView('choose');
            return;
        }

        navigate('/register/info');
    };

    const createAccount = async () => {
        const data = authService.getRegistrationData();

        if (!data.email || !data.password || !data.name || !data.username) {
            throw new Error('Dados incompletos');
        }

        return authService.register({
            name: data.name,
            username: data.username,
            email: data.email,
            password: data.password,
            studyMode,
        });
    };

    const finish = (user: AuthResponse, importFailedTitle?: string) => {
        sessionStorage.clear();

        if (importFailedTitle) {
            sessionStorage.setItem('import_failed', importFailedTitle);
        }

        updateAuthUser(user);
        navigate('/dashboard');
    };

    const getErrorMessage = (err: any) =>
        err?.response?.data?.message || err?.message || 'Erro ao completar cadastro';

    const handleSkip = () => {
        setSelectedTemplate(null);
        setTopics([]);
        setError(null);
        setView('mode');
    };

    const handleCreate = async () => {
        setIsLoading(true);
        setError(null);

        let user: AuthResponse;

        try {
            user = await createAccount();
        } catch (err: any) {
            console.error('Erro no registro:', err);
            setError(getErrorMessage(err));
            setIsLoading(false);
            return;
        }

        if (!selectedTemplate || topics.length === 0) {
            finish(user);
            return;
        }

        let importFailed = false;

        try {
            const edital = await editaisService.create({
                nome: selectedTemplate.nome,
                banca: selectedTemplate.banca,
                dataProva: new Date(selectedTemplate.dataProva),
                local: selectedTemplate.local,
            });

            for (const topic of topics) {
                await topicsService.create({
                    name: topic.name,
                    notebookColor: topic.notebookColor,
                    difficulty: topic.difficulty,
                    editalId: edital.id,
                    tags: [],
                    contents: topic.contents.map(({ title, importance }) => ({ title, importance })),
                });
            }
        } catch (err) {
            importFailed = true;
            console.error('Conta criada, mas a importação do edital falhou:', err);
        }

        finish(user, importFailed ? selectedTemplate.title : undefined);
    };

    const headerByView: Record<View, { title: string; subtitle: string }> = {
        choose: {
            title: 'Escolha um edital',
            subtitle: 'Selecione um edital ou clique em pular',
        },
        concursos: {
            title: 'Concursos públicos',
            subtitle: 'Busque pelo nome do seu edital',
        },
        editor: {
            title: 'Revise seus tópicos',
            subtitle: `${selectedTemplate?.title ?? ''} — ajuste o que quiser antes de continuar`,
        },
        mode: {
            title: 'Como você quer estudar?',
            subtitle: 'Escolha seu modo de estudo. Você pode trocar depois.',
        },
    };

    const { title, subtitle } = headerByView[view];

    return (
        <div className={styles.container}>
            <div className={`${styles.card} ${view === 'editor' ? styles.cardWide : ''}`}>
                <div className={styles.header}>
                    <Text as="h2" variant="pageTitle" className={styles.title}>
                        {title}
                    </Text>
                    <Text variant="body" className={styles.subtitle}>
                        {subtitle}
                    </Text>
                </div>

                {error && (
                    <div className={styles.errorBox}>
                        <Text variant="helper" className={styles.errorText}>
                            {error}
                        </Text>
                    </div>
                )}

                {view === 'choose' && (
                    <>
                        <div className={styles.templatesGrid}>
                            <button
                                className={styles.templateCard}
                                onClick={() => openEditor(getTemplateById('enem'))}
                                disabled={isLoading}
                            >
                                <span className={styles.templateIcon}>1</span>
                                <Text variant="cardTitle" className={styles.templateTitle}>
                                    ENEM
                                </Text>
                                <Text variant="caption" className={styles.templateDescription}>
                                    Importar edital do ENEM
                                </Text>
                            </button>

                            <button
                                className={styles.templateCard}
                                onClick={() => setView('concursos')}
                                disabled={isLoading}
                            >
                                <span className={styles.templateIcon}>2</span>
                                <Text variant="cardTitle" className={styles.templateTitle}>
                                    Concursos Públicos
                                </Text>
                                <Text variant="caption" className={styles.templateDescription}>
                                    Importar edital de Concurso
                                </Text>
                            </button>
                        </div>

                        <div className={styles.buttonGroup}>
                            <Button type="button" variant="secondary" onClick={handleBack} disabled={isLoading}>
                                Voltar
                            </Button>
                            <Button type="button" variant="secondary" onClick={handleSkip} disabled={isLoading}>
                                Pular
                            </Button>
                        </div>
                    </>
                )}

                {view === 'concursos' && (
                    <>
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar edital pelo nome..."
                            autoFocus
                            className={styles.searchInput}
                        />

                        <div className={styles.templateList}>
                            {filteredConcursos.map(template => (
                                <button
                                    key={template.id}
                                    className={styles.templateRow}
                                    onClick={() => openEditor(template)}
                                >
                                    <Text variant="cardTitle" className={styles.templateTitle}>
                                        {template.title}
                                    </Text>
                                    <Text variant="caption" className={styles.templateDescription}>
                                        {template.description}
                                    </Text>
                                </button>
                            ))}

                            {filteredConcursos.length === 0 && (
                                <Text variant="caption" className={styles.emptyList}>
                                    Nenhum edital encontrado
                                </Text>
                            )}
                        </div>

                        <div className={styles.buttonGroup}>
                            <Button type="button" variant="secondary" onClick={handleBack}>
                                Voltar
                            </Button>
                        </div>
                    </>
                )}

                {view === 'editor' && (
                    <>
                        <div className={styles.editorWrapper}>
                            <ImportEditalEditor topics={topics} onChange={setTopics} />
                        </div>

                        <div className={styles.buttonGroup}>
                            <Button type="button" variant="secondary" onClick={handleBack} disabled={isLoading}>
                                Voltar
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                onClick={() => setView('mode')}
                                disabled={topics.length === 0}
                            >
                                Continuar com {topics.length} tópico(s)
                            </Button>
                        </div>
                    </>
                )}

                {view === 'mode' && (
                    <>
                        <div className={styles.templatesGrid}>
                            <button
                                type="button"
                                className={`${styles.templateCard} ${studyMode === 'cycle' ? styles.selected : ''}`}
                                onClick={() => setStudyMode('cycle')}
                                disabled={isLoading}
                            >
                                <span className={`${styles.modeIcon} material-icons`}>donut_large</span>
                                <Text variant="cardTitle" className={styles.templateTitle}>
                                    Ciclo
                                </Text>
                                <Text variant="caption" className={styles.templateDescription}>
                                    Blocos de estudo em sequência, sem horário fixo. Você segue a ordem do ciclo no seu ritmo.
                                </Text>
                            </button>

                            <button
                                type="button"
                                className={`${styles.templateCard} ${studyMode === 'planner' ? styles.selected : ''}`}
                                onClick={() => setStudyMode('planner')}
                                disabled={isLoading}
                            >
                                <span className={`${styles.modeIcon} material-icons`}>calendar_month</span>
                                <Text variant="cardTitle" className={styles.templateTitle}>
                                    Cronograma
                                </Text>
                                <Text variant="caption" className={styles.templateDescription}>
                                    Horários fixos na semana. Você monta a grade depois, no menu Planejamento.
                                </Text>
                            </button>
                        </div>

                        <div className={styles.buttonGroup}>
                            <Button type="button" variant="secondary" onClick={handleBack} disabled={isLoading}>
                                Voltar
                            </Button>
                            <Button type="button" variant="primary" onClick={handleCreate} disabled={isLoading}>
                                {isLoading ? 'Criando sua conta...' : 'Criar conta'}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
