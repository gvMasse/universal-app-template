import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../hooks/use-colors';
import { getContainerClass, ICON_COLOR, LABEL, type Variant } from './style';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
}

function Leading({
  variant,
  icon,
  loading
}: Pick<Props, 'icon' | 'loading'> & { variant: Variant }) {
  const color = useColors()[ICON_COLOR[variant]];
  if (loading) return <ActivityIndicator color={color} />;
  return icon ? <Ionicons name={icon} size={18} color={color} /> : null;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  testID
}: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      className={getContainerClass(variant, inactive)}
    >
      <Leading variant={variant} icon={icon} loading={loading} />
      <Text className={`text-base font-semibold ${LABEL[variant]}`}>{title}</Text>
    </Pressable>
  );
}
