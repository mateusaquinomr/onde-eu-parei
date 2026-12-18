export interface StudyDay {
    date: string;
    minutes: number;
    contentsCompleted: number;
    reviewsDone: number;
    manualChecks: number;
}

export interface StudyWeekDay {
    date: string;
    label: string;
    studied: boolean;
    isToday: boolean;
    isFuture: boolean;
}
