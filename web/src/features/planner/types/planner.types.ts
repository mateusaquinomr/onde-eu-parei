export interface PlannerSlot {
    id: string;
    weekday: number;
    startTime: string;
    endTime: string;
    topicId: string;
}

export interface Planner {
    id: string | null;
    slots: PlannerSlot[];
    updatedAt: string | null;
}

export interface PlannerSession {
    id: string;
    slotId: string;
    date: string;
    topicId: string;
    startTime: string;
    endTime: string;
    plannedMinutes: number;
    studiedMinutes: number;
    completed: boolean;
    completedAt: string | null;
}

export type SlotStatus =
    | 'concluido'
    | 'em_andamento'
    | 'parcial'
    | 'nao_estudado'
    | 'a_seguir'
    | 'pendente';

export interface DaySlot {
    slot: PlannerSlot;
    date: string;
    plannedMinutes: number;
    studiedMinutes: number;
    completed: boolean;
    status: SlotStatus;
}
