import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { useColors } from '../../hooks/use-colors';

interface Props extends Omit<TextInputProps, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
}

export default function TextField({ label, value, onChange, error, ...input }: Props) {
  const { muted } = useColors();
  return (
    <View className="gap-1">
      <Text className="text-sm font-semibold text-ink">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholderTextColor={muted}
        className={`rounded-2xl border bg-card px-4 py-3 text-base text-ink ${error ? 'border-danger' : 'border-line'}`}
        {...input}
      />
      {error ? <Text className="text-sm text-danger">{error}</Text> : null}
    </View>
  );
}
