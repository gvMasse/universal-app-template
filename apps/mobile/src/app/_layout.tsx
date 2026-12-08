import '../services/polyfills';
import '../global.css';
import '../translations';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@app/theme';
import ToastHost from '../commons/toast-host/component';
import { api, TRPCProvider } from '../services/api';
import { queryClient } from '../services/query-client';
import { loadSession } from '../services/session';

function Routes() {
  const { t } = useTranslation();
  return (
    <Stack
      screenOptions={{
        headerBackTitle: t('common.back'),
        headerTintColor: COLORS.primary,
        headerShadowVisible: false,
        title: '',
        headerStyle: { backgroundColor: COLORS.surface }
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void loadSession().finally(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={api} queryClient={queryClient}>
        <View className="flex-1">
          <StatusBar style="dark" />
          <Routes />
          <ToastHost />
        </View>
      </TRPCProvider>
    </QueryClientProvider>
  );
}
