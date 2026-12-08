import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import type { ItemView } from '@app/api/client';
import { COLORS } from '@app/theme';
import { s } from '../../style';

interface Props {
  item: ItemView;
  disabled: boolean;
  onRemove: (id: string) => void;
}

export default function ItemRow({ item, disabled, onRemove }: Props) {
  const { t } = useTranslation();
  return (
    <View className={s.row} testID="item-row">
      <Text className={s.rowTitle}>{item.title}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('items.remove', { title: item.title })}
        testID={`item-remove-${item.title}`}
        hitSlop={12}
        disabled={disabled}
        onPress={() => onRemove(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
      </Pressable>
    </View>
  );
}
