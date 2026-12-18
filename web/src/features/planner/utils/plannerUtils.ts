import type { DaySlot, PlannerSession, PlannerSlot, SlotStatus } from '../types/planner.types';

export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const WEEKDAY_LONG = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
];

export const NOTEBOOK_COLORS: Record<string, string> = {
    azul: '#3B82F6',
    amarelo: '#F59E0B',
    vermelho: '#EF4444',
    verde: '#10B981',
    rosa: '#EC4899',
    preto: '#1F2937',
};

export const STATUS_LABELS: Record<SlotStatus, string> = {
    concluido: 'Concluído',
    em_andamento: 'Em andamento',
    parcial: 'Parcial',
    nao_estudado: 'Não estudado',
    a_seguir: 'A seguir',
    pendente: 'Pendente',
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const pad = (value: number) => String(value).padStart(2, '0');

export const toDateKey = (date: Date): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromDateKey = (key: string): Date => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day);
};

export const addDays = (key: string, amount: number): string => {
    const date = fromDateKey(key);
    date.setDate(date.getDate() + amount);
    return toDateKey(date);
};

export const weekdayOf = (key: string): number => fromDateKey(key).getDay();

export const isValidTime = (time: string): boolean => TIME_RE.test(time);

export const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
};

export const minutesToTime = (total: number): string => {
    const clamped = Math.max(0, Math.min(total, 23 * 60 + 59));
    return `${pad(Math.floor(clamped / 60))}:${pad(clamped % 60)}`;
};

export const slotDuration = (slot: Pick<PlannerSlot, 'startTime' | 'endTime'>): number => {
    if (!isValidTime(slot.startTime) || !isValidTime(slot.endTime)) return 0;
    return Math.max(0, timeToMinutes(slot.endTime) - timeToMinutes(slot.startTime));
};

export const formatDuration = (minutes: number): string => {
    const total = Math.max(0, Math.round(minutes));
    const hours = Math.floor(total / 60);
    const rest = total % 60;
    if (hours === 0) return `${rest}min`;
    if (rest === 0) return `${hours}h`;
    return `${hours}h${pad(rest)}`;
};

export const formatDateLabel = (key: string, todayKey: string): string => {
    if (key === todayKey) return 'Hoje';
    if (key === addDays(todayKey, 1)) return 'Amanhã';
    if (key === addDays(todayKey, -1)) return 'Ontem';
    const date = fromDateKey(key);
    return `${WEEKDAY_SHORT[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};

export const sortSlots = <T extends { startTime: string }>(slots: T[]): T[] =>
    [...slots].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

export const getSlotIssues = (slots: PlannerSlot[]): Record<string, string> => {
    const issues: Record<string, string> = {};

    slots.forEach(slot => {
        if (!slot.topicId) {
            issues[slot.id] = 'Escolha um tópico';
        } else if (!isValidTime(slot.startTime) || !isValidTime(slot.endTime)) {
            issues[slot.id] = 'Informe o horário';
        } else if (timeToMinutes(slot.endTime) <= timeToMinutes(slot.startTime)) {
            issues[slot.id] = 'O fim deve ser depois do início';
        }
    });

    for (let day = 0; day <= 6; day++) {
        const daySlots = sortSlots(
            slots.filter(slot =>
                slot.weekday === day && isValidTime(slot.startTime) && isValidTime(slot.endTime)
            )
        );

        for (let i = 1; i < daySlots.length; i++) {
            const previous = daySlots[i - 1];
            const current = daySlots[i];
            if (timeToMinutes(current.startTime) < timeToMinutes(previous.endTime)) {
                if (!issues[current.id]) issues[current.id] = 'Sobrepõe outro horário';
                if (!issues[previous.id]) issues[previous.id] = 'Sobrepõe outro horário';
            }
        }
    }

    return issues;
};

export const deriveStatus = (
    dateKey: string,
    slot: Pick<PlannerSlot, 'startTime' | 'endTime'>,
    session: PlannerSession | undefined,
    todayKey: string,
    nowMinutes: number
): SlotStatus => {
    if (session?.completed) return 'concluido';

    const studied = (session?.studiedMinutes ?? 0) > 0;

    if (dateKey < todayKey) return studied ? 'parcial' : 'nao_estudado';
    if (dateKey > todayKey) return 'a_seguir';

    if (nowMinutes >= timeToMinutes(slot.endTime)) {
        return studied ? 'parcial' : 'nao_estudado';
    }

    if (studied) return 'em_andamento';

    return nowMinutes >= timeToMinutes(slot.startTime) ? 'pendente' : 'a_seguir';
};

export const buildDaySlots = (
    slots: PlannerSlot[],
    sessionsBySlot: Record<string, PlannerSession>,
    dateKey: string,
    todayKey: string,
    nowMinutes: number
): DaySlot[] => {
    const weekday = weekdayOf(dateKey);
    const known = new Set<string>();
    const items: DaySlot[] = [];

    slots
        .filter(slot => slot.weekday === weekday)
        .forEach(slot => {
            known.add(slot.id);
            const session = sessionsBySlot[slot.id];
            items.push({
                slot,
                date: dateKey,
                plannedMinutes: slotDuration(slot),
                studiedMinutes: session?.studiedMinutes ?? 0,
                completed: session?.completed ?? false,
                status: deriveStatus(dateKey, slot, session, todayKey, nowMinutes),
            });
        });

    Object.values(sessionsBySlot).forEach(session => {
        if (known.has(session.slotId)) return;
        const slot: PlannerSlot = {
            id: session.slotId,
            weekday,
            startTime: session.startTime,
            endTime: session.endTime,
            topicId: session.topicId,
        };
        items.push({
            slot,
            date: dateKey,
            plannedMinutes: session.plannedMinutes,
            studiedMinutes: session.studiedMinutes,
            completed: session.completed,
            status: deriveStatus(dateKey, slot, session, todayKey, nowMinutes),
        });
    });

    return sortSlots(items.map(item => ({ ...item, startTime: item.slot.startTime })))
        .map(({ startTime: _startTime, ...item }) => item);
};

export const pickDefaultSlot = (items: DaySlot[]): DaySlot | undefined =>
    items.find(item => item.status === 'em_andamento') ??
    items.find(item => item.status === 'pendente') ??
    items.find(item => item.status === 'a_seguir') ??
    items[0];

export const getWeeklyMinutes = (slots: PlannerSlot[]): number =>
    slots.reduce((sum, slot) => sum + slotDuration(slot), 0);

export const startOfWeek = (key: string): string => {
    const diff = (weekdayOf(key) + 6) % 7;
    return addDays(key, -diff);
};

export const formatShortDate = (key: string): string => {
    const date = fromDateKey(key);
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};

export const formatWeekRange = (weekStart: string): string =>
    `${formatShortDate(weekStart)} – ${formatShortDate(addDays(weekStart, 6))}`;

export interface WeekDay {
    date: string;
    items: DaySlot[];
}

export const buildWeekDays = (
    slots: PlannerSlot[],
    sessions: PlannerSession[],
    weekStart: string,
    todayKey: string,
    nowMinutes: number
): WeekDay[] =>
    Array.from({ length: 7 }, (_, index) => {
        const date = addDays(weekStart, index);
        const bySlot: Record<string, PlannerSession> = {};
        sessions.forEach(session => {
            if (session.date === date) bySlot[session.slotId] = session;
        });
        return { date, items: buildDaySlots(slots, bySlot, date, todayKey, nowMinutes) };
    });
