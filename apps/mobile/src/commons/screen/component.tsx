import type { ReactElement, ReactNode } from 'react';
import { ScrollView, View, type RefreshControlProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const SafeArea = withUniwind(SafeAreaView);

interface Props {
  children: ReactNode;
  scroll?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
  edges?: ('top' | 'bottom')[];
}

export default function Screen({
  children,
  scroll = true,
  refreshControl,
  edges = ['top']
}: Props) {
  return (
    <SafeArea edges={edges} className="flex-1 bg-surface">
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-4 p-4 pb-12"
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      ) : (
        <View className="flex-1">{children}</View>
      )}
    </SafeArea>
  );
}
