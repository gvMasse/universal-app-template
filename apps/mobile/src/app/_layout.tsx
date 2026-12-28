import '../services/polyfills';
import '../global.css';
import '../translations';
import { View } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ToastHost from '../commons/toast-host/component';
import { useColors, useScheme } from '../hooks/use-colors';
import { api, TRPCProvider } from '../services/api';
import { queryClient } from '../services/query-client';
import { applyTheme, readTheme } from '../services/theme';

applyTheme(readTheme());

function useNavigationTheme() {
  const colors = useColors();
  const base = useScheme() === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.surface,
      card: colors.card,
      text: colors.ink,
      border: colors.line
    }
  };
}

function Routes() {
  const { t } = useTranslation();
  const theme = useNavigationTheme();
  return (
    <ThemeProvider value={theme}>
      <Stack
        screenOptions={{
          headerBackTitle: t('common.back'),
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
          title: '',
          headerStyle: { backgroundColor: theme.colors.background }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={api} queryClient={queryClient}>
        <View className="flex-1">
          <StatusBar style="auto" />
          <Routes />
          <ToastHost />
        </View>
      </TRPCProvider>
    </QueryClientProvider>
  );
}
