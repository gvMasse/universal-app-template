import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../../../../commons/button/component';
import TextField from '../../../../commons/text-field/component';
import { isValidTitle } from '../../check';
import { s } from '../../style';

interface Props {
  adding: boolean;
  onAdd: (title: string, onDone: () => void) => void;
}

export default function AddItem({ adding, onAdd }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  return (
    <View className={s.addRow}>
      <View className={s.addField}>
        <TextField
          testID="item-title"
          label={t('items.newItem')}
          placeholder={t('items.placeholder')}
          value={title}
          onChange={setTitle}
          returnKeyType="done"
        />
      </View>
      <Button
        testID="item-add"
        title={t('items.add')}
        disabled={!isValidTitle(title)}
        loading={adding}
        onPress={() => onAdd(title, () => setTitle(''))}
      />
    </View>
  );
}
