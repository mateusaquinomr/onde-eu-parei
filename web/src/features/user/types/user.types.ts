export type StudyMode = 'cycle' | 'planner';

export interface OnboardingState {
    completedAt: string | null;
    dismissedAt: string | null;
}

export interface OnboardingChanges {
    completed?: boolean;
    dismissed?: boolean;
}

export interface User {
    id: string;
    name: string;
    username: string;
    email: string;
    avatar?: string;
    studyMode?: StudyMode;
    studyGoal?: string;
    studyGoalCustom?: string;
    onboarding?: OnboardingState;
    createdAt: Date;
    updatedAt: Date;
}

export interface UpdateUserData {
    name?: string;
    username?: string;
    email?: string;
    avatar?: string;
    studyMode?: StudyMode;
    studyGoal?: string;
    studyGoalCustom?: string;
}