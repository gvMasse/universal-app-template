import { Pressable, Text, View } from 'react-native';
import { s } from '../../style';

interface Props<T extends string> {
  title: string;
  testID: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export default function ChoicePanel<T extends string>(props: Props<T>) {
  return (
    <View className={s.panel}>
      <Text className={s.panelTitle}>{props.title}</Text>
      <View className={s.chips}>
        {props.options.map(({ value, label }) => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === props.value }}
            testID={`${props.testID}-${value}`}
            onPress={() => props.onChange(value)}
            className={s.chip(value === props.value)}
          >
            <Text className={s.chipText(value === props.value)}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
