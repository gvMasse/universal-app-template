import { RefreshControl, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Button from '../../commons/button/component';
import Screen from '../../commons/screen/component';
import { useSession } from '../../hooks/use-session';
import AddItem from './child-component/add-item/component';
import ItemRow from './child-component/item-row/component';
import { useItems } from './getter';
import { useItemActions } from './setter';
import { s } from './style';

function SignedOut() {
  const { t } = useTranslation();
  return (
    <View className={s.panel}>
      <Text className={s.body}>{t('items.signedOut')}</Text>
      <Button
        testID="items-login"
        title={t('profile.login')}
        onPress={() => router.push('/login')}
      />
    </View>
  );
}

function ItemPanel() {
  const { t } = useTranslation();
  const items = useItems(true);
  const actions = useItemActions();
  return (
    <View className={s.panel}>
      <AddItem adding={actions.adding} onAdd={actions.add} />
      {items.data?.length === 0 && <Text className={s.muted}>{t('items.empty')}</Text>}
      <View testID="item-list">
        {items.data?.map(item => (
          <ItemRow
            key={item.id}
            item={item}
            disabled={actions.removing}
            onRemove={actions.remove}
          />
        ))}
      </View>
    </View>
  );
}

export default function Items() {
  const { t } = useTranslation();
  const { isLoggedIn } = useSession();
  const items = useItems(isLoggedIn);
  return (
    <Screen
      refreshControl={
        <RefreshControl refreshing={items.isRefetching} onRefresh={() => void items.refetch()} />
      }
    >
      <Text accessibilityRole="header" className={s.title}>
        {t('items.title')}
      </Text>
      {isLoggedIn ? <ItemPanel /> : <SignedOut />}
    </Screen>
  );
}
