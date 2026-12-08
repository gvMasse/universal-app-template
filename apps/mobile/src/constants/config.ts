import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_HOST;

export const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0';
