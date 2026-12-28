import { enemTopicsData } from './enemTopicsData';
import { aleceSMDTopicsData } from './aleceSMDTopicsData';
import { ibgeTopicsData } from './ibgeTopicsData';
import { ifpiTopicsData } from './ifpiTopicsData';
import { iffPsychologyTopicsData } from './iffPsychologyTopicsData';
import { monsenhorGilDentistaTopicsData } from './monsenhorGilDentistaTopicsData';
import type {
    DifficultyLevel,
    EditableTopic,
    ImportanceLevel,
    NotebookColor
} from '../../types/import-edital.types';

export type TemplateCategory = 'enem' | 'concurso';

interface TemplateTopicData {
    name: string;
    notebookColor: NotebookColor;
    difficulty: DifficultyLevel;
    contents: { title: string; importance: ImportanceLevel }[];
}

export interface EditalTemplate {
    id: string;
    category: TemplateCategory;
    title: string;
    description: string;
    nome: string;
    banca: string;
    dataProva: string;
    local: string;
    topics: TemplateTopicData[];
}

export const EDITAL_TEMPLATES: EditalTemplate[] = [
    {
        id: 'enem',
        category: 'enem',
        title: 'ENEM',
        description: 'Modelo com matérias da matriz curricular oficial do ENEM',
        nome: 'ENEM',
        banca: 'INEP',
        dataProva: '2026-11-05',
        local: 'Nacional',
        topics: enemTopicsData
    },
    {
        id: 'alece-smd',
        category: 'concurso',
        title: 'ALECE - SMD',
        description: 'Analista Legislativo - Sistemas e Mídias Digitais',
        nome: 'ALECE - SMD',
        banca: 'ALECE',
        dataProva: '2026-12-15',
        local: 'Ceará',
        topics: aleceSMDTopicsData
    },
    {
        id: 'ibge',
        category: 'concurso',
        title: 'IBGE - TI',
        description: 'Analista Censitário - Tecnologia da Informação',
        nome: 'IBGE - Analista Censitário - TI',
        banca: 'IBGE',
        dataProva: '2026-12-15',
        local: 'Nacional',
        topics: ibgeTopicsData
    },
    {
        id: 'ifpi',
        category: 'concurso',
        title: 'IFPI',
        description: 'Técnico-Administrativo em Educação - Tecnologia da Informação',
        nome: 'IFPI',
        banca: 'IDECAN',
        dataProva: '2026-10-18',
        local: 'Piauí',
        topics: ifpiTopicsData
    },
    {
        id: 'iff-psicologo',
        category: 'concurso',
        title: 'IFF - Psicólogo',
        description: 'Psicólogo / Analista em Educação - Área Saúde - Especialidade: Psicologia',
        nome: 'IFF - Psicólogo',
        banca: 'Instituto AOCP',
        dataProva: '2027-04-04',
        local: 'Cabo Frio (RJ)',
        topics: iffPsychologyTopicsData
    },
    {
        id: 'monsenhor-gil-cirurgiao-dentista',
        category: 'concurso',
        title: 'Pref. de Monsenhor Gil - Cirurgião Dentista',
        description: 'Concurso público da Prefeitura Municipal de Monsenhor Gil-PI',
        nome: 'Monsenhor Gil - Cirurgião Dentista',
        banca: 'Instituto Legatus',
        dataProva: '2027-01-17',
        local: 'Monsenhor Gil (PI)',
        topics: monsenhorGilDentistaTopicsData
    }
];

export function getTemplateById(id: string): EditalTemplate | undefined {
    return EDITAL_TEMPLATES.find(t => t.id === id);
}

export function getTemplatesByCategory(category: TemplateCategory): EditalTemplate[] {
    return EDITAL_TEMPLATES.filter(t => t.category === category);
}

export function buildEditableTopics(template: EditalTemplate): EditableTopic[] {
    return template.topics.map(topic => ({
        id: crypto.randomUUID(),
        name: topic.name,
        notebookColor: topic.notebookColor,
        difficulty: topic.difficulty,
        contents: topic.contents.map(content => ({
            id: crypto.randomUUID(),
            title: content.title,
            importance: content.importance
        }))
    }));
}
