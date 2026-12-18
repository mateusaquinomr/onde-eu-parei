import api from '@/shared/services/api/api';
import type { User, UpdateUserData, OnboardingState, OnboardingChanges } from '../types/user.types';

const EMPTY_ONBOARDING: OnboardingState = { completedAt: null, dismissedAt: null };

export const userService = {

    getProfile: async (): Promise<User> => {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    updateProfile: async (data: UpdateUserData): Promise<User> => {
        const response = await api.put('/users/profile', data);

        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const currentUser = JSON.parse(storedUser);
            const updatedUser = { ...currentUser, ...response.data };
            localStorage.setItem('user', JSON.stringify(updatedUser));
        }

        return response.data;
    },

    getOnboarding: async (): Promise<OnboardingState> => {
        const response = await api.get('/users/profile');
        return response.data.onboarding ?? EMPTY_ONBOARDING;
    },

    updateOnboarding: async (changes: OnboardingChanges): Promise<OnboardingState> => {
        const response = await api.put('/users/profile', { onboarding: changes });
        return response.data.onboarding ?? EMPTY_ONBOARDING;
    },
};