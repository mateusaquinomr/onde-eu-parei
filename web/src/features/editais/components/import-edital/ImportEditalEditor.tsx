import type { Dispatch, SetStateAction } from 'react';
import { Text } from '@/shared/components/ui/Text/Text';
import { TopicEditorRow } from './TopicEditorRow';
import type { EditableTopic, ImportanceLevel } from '../../types/import-edital.types';
import styles from './ImportEditalEditor.module.css';

interface ImportEditalEditorProps {
    topics: EditableTopic[];
    onChange: Dispatch<SetStateAction<EditableTopic[]>>;
    emptyMessage?: string;
}

export function ImportEditalEditor({
    topics,
    onChange,
    emptyMessage = 'Nenhum tópico para importar'
}: ImportEditalEditorProps) {
    const handleAddTopic = () => {
        onChange(prev => [
            ...prev,
            {
                id: crypto.randomUUID(),
                name: '',
                notebookColor: 'azul',
                difficulty: 'medio',
                contents: [],
                isNew: true
            }
        ]);
    };

    const handleUpdateTopic = (topicId: string, field: string, value: any) => {
        onChange(prev => prev.map(topic =>
            topic.id === topicId ? { ...topic, [field]: value } : topic
        ));
    };

    const handleDeleteTopic = (topicId: string) => {
        onChange(prev => prev.filter(topic => topic.id !== topicId));
    };

    const handleUpdateContent = (
        topicId: string,
        contentId: string,
        title: string,
        importance: ImportanceLevel
    ) => {
        onChange(prev => prev.map(topic => {
            if (topic.id !== topicId) return topic;

            return {
                ...topic,
                contents: topic.contents.map(content =>
                    content.id === contentId
                        ? { ...content, title, importance }
                        : content
                )
            };
        }));
    };

    const handleDeleteContent = (topicId: string, contentId: string) => {
        onChange(prev => prev.map(topic => {
            if (topic.id !== topicId) return topic;

            return {
                ...topic,
                contents: topic.contents.filter(content => content.id !== contentId)
            };
        }));
    };

    const handleAddContent = (
        topicId: string,
        newContent: { title: string; importance: ImportanceLevel }
    ) => {
        onChange(prev => prev.map(topic => {
            if (topic.id !== topicId) return topic;

            return {
                ...topic,
                contents: [
                    ...topic.contents,
                    {
                        id: crypto.randomUUID(),
                        title: newContent.title,
                        importance: newContent.importance
                    }
                ]
            };
        }));
    };

    return (
        <div className={styles.topicsEditor}>
            <div className={styles.editorHeader}>
                <div></div>
                <div className={styles.headerTopic}>Tópico</div>
                <div className={styles.headerCaderno}>Caderno</div>
                <div className={styles.headerDifficulty}>Dificuldade</div>
                <div className={styles.headerActions}></div>
            </div>

            <div className={styles.topicsList}>
                {topics.map((topic, idx) => (
                    <TopicEditorRow
                        key={topic.id}
                        id={topic.id}
                        name={topic.name}
                        notebookColor={topic.notebookColor}
                        difficulty={topic.difficulty}
                        contents={topic.contents}
                        index={idx + 1}
                        initialEditing={topic.isNew}
                        onUpdate={handleUpdateTopic}
                        onDelete={handleDeleteTopic}
                        onUpdateContent={handleUpdateContent}
                        onDeleteContent={handleDeleteContent}
                        onAddContent={handleAddContent}
                    />
                ))}
            </div>

            {topics.length === 0 && (
                <div className={styles.emptyTopics}>
                    <Text variant="body">{emptyMessage}</Text>
                </div>
            )}

            <button type="button" className={styles.addTopicBtn} onClick={handleAddTopic}>
                <span className="material-icons">add</span>
                Adicionar tópico
            </button>
        </div>
    );
}
