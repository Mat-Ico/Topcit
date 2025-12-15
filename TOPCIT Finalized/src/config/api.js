const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
    LOGIN: `${API_BASE_URL}/auth/login`,
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    GET_USER: `${API_BASE_URL}/auth/me`,
    LEADERBOARDS: `${API_BASE_URL}/leaderboards`,
    USER_RANK: (userId) => `${API_BASE_URL}/user/rank/${userId}`,
    USER_DASHBOARD: (userId) => `${API_BASE_URL}/user/${userId}/dashboard`,
    USER_PROFILE: (userId) => `${API_BASE_URL}/user/${userId}/profile`,
    USER_SETTINGS: (userId) => `${API_BASE_URL}/user/${userId}/settings`,
    CHANGE_PASSWORD: (userId) => `${API_BASE_URL}/user/${userId}/change-password`,
    DELETE_ACCOUNT: (userId) => `${API_BASE_URL}/user/${userId}`,
    UPDATE_STUDY_TIME: (userId) => `${API_BASE_URL}/user/${userId}/study-time`,
    COURSES: `${API_BASE_URL}/courses`,
    USER_COURSES: (userId) => `${API_BASE_URL}/user/${userId}/courses`,
    COURSE_LESSONS: (courseSlug) => `${API_BASE_URL}/courses/${courseSlug}/lessons`,
    LESSON_QUIZ: (lessonId) => `${API_BASE_URL}/lessons/${lessonId}/quiz`,
    SUBMIT_QUIZ: (lessonId) => `${API_BASE_URL}/lessons/${lessonId}/submit-quiz`,
    COMPLETE_LESSON: (lessonId) => `${API_BASE_URL}/lessons/${lessonId}/complete`,
};

export default API_BASE_URL;
