import Constants from 'expo-constants';

const host = Constants.expoConfig?.hostUri?.split(':')[0] || '192.168.1.48';
export const API_URL = `http://${host}:5000`;
