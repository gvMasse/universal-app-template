import { Text } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Screen from '../../commons/screen/component';
import TextField from '../../commons/text-field/component';
import FormFooter from '../register/child-component/form-footer/component';
import { getLoginInputProps, LOGIN_FIELDS } from '../register/mapper';
import { useLoginForm } from '../register/setter';
import { s } from '../register/style';

export default function Login() {
  const { t } = useTranslation();
  const { form, failure } = useLoginForm();

  return (
    <Screen edges={[]}>
      <Text accessibilityRole="header" className={s.title}>
        {t('profile.login')}
      </Text>
      {LOGIN_FIELDS.map(name => (
        <form.Field key={name} name={name}>
          {field => (
            <TextField
              {...getLoginInputProps(name)}
              testID={`login-${name}`}
              label={t(`auth.${name}`)}
              value={field.state.value}
              onChange={field.handleChange}
              error={field.state.meta.errors.length ? t('auth.required') : undefined}
            />
          )}
        </form.Field>
      ))}
      <form.Subscribe selector={state => state.isSubmitting}>
        {submitting => (
          <FormFooter
            failure={failure}
            submitting={submitting}
            submitLabel={t('profile.login')}
            submitTestID="login-submit"
            onSubmit={() => void form.handleSubmit()}
            switchLabel={t('auth.noAccount')}
            onSwitch={() => router.replace('/register')}
          />
        )}
      </form.Subscribe>
    </Screen>
  );
}
