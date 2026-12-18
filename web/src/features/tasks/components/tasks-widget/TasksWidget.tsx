import { useState } from 'react';
import { Widget } from '@/features/dashboard/components/Widget/Widget';
import { useTasks, TASKS_RECENT_DAYS } from '../../hooks/useTasks';
import { useEditais } from '@/features/editais/hooks/useEditais';
import type { Task } from '../../types/task.types';
import styles from './TasksWidget.module.css';

function parseDateInputAsUTC(dateString: string): string {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toISOString();
}

function formatDateUTC(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        timeZone: 'UTC'
    });
}

type TaskTab = 'todos' | 'com_data' | 'feitos';

const compareByDueDate = (a: Task, b: Task) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
};

const formatCompletedAt = (value?: string): string => {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
};

function isOverdue(dueDate?: string, completed?: boolean): boolean {
    if (!dueDate || completed) return false;
    const today = new Date();
    const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const dueUTC = new Date(dueDate).getTime();
    return dueUTC < todayUTC;
}

export function TasksWidget() {
    const {
        tasks,
        loading,
        hasMoreOlder,
        loadingOlder,
        olderLoaded,
        loadOlderCompleted,
        createTask,
        toggleTask,
        deleteTask
    } = useTasks();
    const { editais } = useEditais();
    const [activeTab, setActiveTab] = useState<TaskTab>('todos');
    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [editalId, setEditalId] = useState('');

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setDueDate('');
        setEditalId('');
        setShowForm(false);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        await createTask({
            title: title.trim(),
            description: description.trim() || undefined,
            dueDate: dueDate ? parseDateInputAsUTC(dueDate) : undefined,
            editalId: editalId || undefined
        });
        resetForm();
        setActiveTab('todos');
    };

    const pendingTasks = tasks.filter(task => !task.completed).sort(compareByDueDate);
    const datedTasks = pendingTasks.filter(task => task.dueDate);
    const completedTasks = tasks
        .filter(task => task.completed)
        .sort((a, b) =>
            new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime()
        );

    const visibleTasks = activeTab === 'todos'
        ? pendingTasks
        : activeTab === 'com_data'
            ? datedTasks
            : completedTasks;

    const emptyMessage = activeTab === 'feitos'
        ? 'Nenhuma tarefa concluída'
        : activeTab === 'com_data'
            ? 'Nenhuma tarefa com data'
            : 'Nenhuma tarefa pendente';

    const getEditalNome = (id?: string) => {
        if (!id) return null;
        return editais.find(e => e.id === id)?.nome || null;
    };

    if (loading) {
        return (
            <Widget title="Tarefas">
                <div className={styles.loading}>Carregando tarefas...</div>
            </Widget>
        );
    }

    const addButton = (
        <button
            className={styles.addButton}
            onClick={() => setShowForm(prev => !prev)}
            title="Nova tarefa"
        >
            <span className="material-icons">{showForm ? 'close' : 'add'}</span>
        </button>
    );

    return (
        <Widget title="Tarefas" headerAction={addButton}>
            <div className={styles.container}>
                <div className={styles.tabs}>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'todos' ? styles.tabActive : ''}`}
                        onClick={() => setActiveTab('todos')}
                    >
                        Todos
                    </button>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'com_data' ? styles.tabActive : ''}`}
                        onClick={() => setActiveTab('com_data')}
                    >
                        Com data
                    </button>
                    <button
                        className={`${styles.tabButton} ${activeTab === 'feitos' ? styles.tabActive : ''}`}
                        onClick={() => setActiveTab('feitos')}
                    >
                        Feitos
                    </button>
                </div>

                {showForm && (
                    <form className={styles.form} onSubmit={handleCreate}>
                        <input
                            className={styles.input}
                            type="text"
                            placeholder="O que você precisa fazer?"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            autoFocus
                        />
                        <textarea
                            className={styles.textarea}
                            placeholder="Descrição (opcional)"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={2}
                        />

                        {editais.length > 0 && (
                            <select
                                className={styles.editalSelect}
                                value={editalId}
                                onChange={(e) => setEditalId(e.target.value)}
                            >
                                <option value="">Sem edital vinculado</option>
                                {editais.map(edital => (
                                    <option key={edital.id} value={edital.id}>
                                        {edital.nome}
                                    </option>
                                ))}
                            </select>
                        )}

                        <div className={styles.formFooter}>
                            <input
                                className={styles.dateInput}
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                            <button
                                type="submit"
                                className={styles.saveButton}
                                disabled={!title.trim()}
                            >
                                Criar
                            </button>
                        </div>
                    </form>
                )}

                {activeTab === 'feitos' && (
                    <span className={styles.periodHint}>
                        {olderLoaded
                            ? 'Tarefas concluídas'
                            : `Concluídas nos últimos ${TASKS_RECENT_DAYS} dias`}
                    </span>
                )}

                {visibleTasks.length === 0 && !showForm ? (
                    <div className={styles.emptyState}>
                        <span className="material-icons">checklist</span>
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    <ul className={styles.list}>
                        {visibleTasks.map((task: Task) => {
                            const overdue = isOverdue(task.dueDate, task.completed);
                            const editalNome = getEditalNome(task.editalId);
                            return (
                                <li
                                    key={task.id}
                                    className={`${styles.item} ${task.completed ? styles.completedItem : ''} ${overdue ? styles.overdueItem : ''}`}
                                >
                                    <button
                                        className={styles.checkbox}
                                        onClick={() => toggleTask(task.id)}
                                        aria-label={task.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
                                    >
                                        {task.completed && <span className="material-icons">check</span>}
                                    </button>

                                    <div className={styles.itemContent}>
                                        <span className={styles.itemTitle}>{task.title}</span>
                                        {task.description && (
                                            <span className={styles.itemDescription}>{task.description}</span>
                                        )}
                                        {editalNome && (
                                            <span className={styles.editalBadge}>
                                                <span className="material-icons">folder</span>
                                                {editalNome}
                                            </span>
                                        )}
                                    </div>

                                    {task.completed && task.completedAt ? (
                                        <span className={styles.dateBadge}>
                                            {formatCompletedAt(task.completedAt)}
                                        </span>
                                    ) : (
                                        task.dueDate && (
                                            <span className={`${styles.dateBadge} ${overdue ? styles.overdueBadge : ''}`}>
                                                {overdue && <span className="material-icons">warning</span>}
                                                {formatDateUTC(task.dueDate)}
                                            </span>
                                        )
                                    )}

                                    <button
                                        className={styles.deleteButton}
                                        onClick={() => deleteTask(task.id)}
                                        aria-label="Excluir tarefa"
                                    >
                                        <span className="material-icons">close</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {activeTab === 'feitos' && hasMoreOlder && (
                    <button
                        className={styles.moreButton}
                        onClick={loadOlderCompleted}
                        disabled={loadingOlder}
                    >
                        {loadingOlder ? 'Carregando...' : 'Ver anteriores'}
                    </button>
                )}
            </div>
        </Widget>
    );
}
