export const STUDY_DAY_EVENT = 'study-day-updated';

const pad = (value: number) => String(value).padStart(2, '0');

export const getLocalDateKey = (date: Date = new Date()): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const notifyStudyDayUpdated = (): void => {
    window.dispatchEvent(new Event(STUDY_DAY_EVENT));
};
