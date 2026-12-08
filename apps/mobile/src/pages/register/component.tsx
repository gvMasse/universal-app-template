import { Text } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Screen from '../../commons/screen/component';
import TextField from '../../commons/text-field/component';
import FormFooter from './child-component/form-footer/component';
import { getFieldErrorKey, getInputProps, REGISTER_FIELDS } from './mapper';
import { useRegisterForm } from './setter';
import { s } from './style';

export default function Register() {
  const { t } = useTranslation();
  const { form, failure } = useRegisterForm();

  return (
    <Screen edges={[]}>
      <Text accessibilityRole="header" className={s.title}>
        {t('profile.register')}
      </Text>
      {REGISTER_FIELDS.map(name => (
        <form.Field key={name} name={name}>
          {field => (
            <TextField
              {...getInputProps(name)}
              testID={`register-${name}`}
              label={t(`auth.${name}`)}
              value={field.state.value}
              onChange={field.handleChange}
              error={field.state.meta.errors.length ? t(getFieldErrorKey(name)) : undefined}
            />
          )}
        </form.Field>
      ))}
      <form.Subscribe selector={state => state.isSubmitting}>
        {submitting => (
          <FormFooter
            failure={failure}
            submitting={submitting}
            submitLabel={t('profile.register')}
            submitTestID="register-submit"
            onSubmit={() => void form.handleSubmit()}
            switchLabel={t('auth.haveAccount')}
            onSwitch={() => router.replace('/login')}
          />
        )}
      </form.Subscribe>
    </Screen>
  );
}
