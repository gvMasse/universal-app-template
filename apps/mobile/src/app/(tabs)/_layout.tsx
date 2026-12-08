import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@app/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS = [
  { name: 'index', label: 'tabs.items', testID: 'tab-items', icon: 'list-outline' },
  { name: 'profile', label: 'tabs.profile', testID: 'tab-profile', icon: 'person-circle-outline' }
] as const satisfies readonly { name: string; label: string; testID: string; icon: IconName }[];

const icon = (name: IconName) =>
  function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    return <Ionicons name={name} size={size} color={focused ? COLORS.primary : COLORS.muted} />;
  };

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted
      }}
    >
      {TABS.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarButtonTestID: tab.testID,
            title: t(tab.label),
            tabBarIcon: icon(tab.icon)
          }}
        />
      ))}
    </Tabs>
  );
}
