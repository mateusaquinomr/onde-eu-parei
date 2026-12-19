export type ImportanceLevel = 'pouco' | 'normal' | 'muita';
export type NotebookColor = 'azul' | 'amarelo' | 'vermelho' | 'verde' | 'rosa' | 'preto';
export type DifficultyLevel = 'facil' | 'medio' | 'dificil';

export interface EditableContent {
    id: string;
    title: string;
    importance: ImportanceLevel;
}

export interface EditableTopic {
    id: string;
    name: string;
    notebookColor: NotebookColor;
    difficulty: DifficultyLevel;
    contents: EditableContent[];
    isNew?: boolean;
}
