import type { TextInputProps } from 'react-native';
import type { ApiError } from '@app/api/shared';

export const REGISTER_FIELDS = ['name', 'email', 'password'] as const;
export type RegisterField = (typeof REGISTER_FIELDS)[number];

export const LOGIN_FIELDS = ['email', 'password'] as const;
export type LoginField = (typeof LOGIN_FIELDS)[number];

const INPUT_PROPS: Record<RegisterField, TextInputProps> = {
  name: { autoCapitalize: 'words', autoComplete: 'name' },
  email: { autoCapitalize: 'none', keyboardType: 'email-address', autoComplete: 'email' },
  password: { autoCapitalize: 'none', secureTextEntry: true, autoComplete: 'new-password' }
};

export function getInputProps(name: RegisterField): TextInputProps {
  return INPUT_PROPS[name];
}

export function getLoginInputProps(name: LoginField): TextInputProps {
  return name === 'password'
    ? { ...INPUT_PROPS.password, autoComplete: 'password' }
    : INPUT_PROPS[name];
}

export function getFieldErrorKey(name: RegisterField) {
  return name === 'password' ? 'auth.passwordRule' : 'auth.required';
}

const FAILURE_KEYS = {
  'invalid-credentials': 'auth.invalid',
  'email-taken': 'auth.emailTaken',
  'rate-limited': 'auth.rateLimited'
} as const satisfies Partial<Record<ApiError, string>>;

type FailureKey = (typeof FAILURE_KEYS)[keyof typeof FAILURE_KEYS] | 'common.error';

const isFailureCode = (code: string): code is keyof typeof FAILURE_KEYS => code in FAILURE_KEYS;

export function getFailureKey(code: ApiError | null): FailureKey {
  return code && isFailureCode(code) ? FAILURE_KEYS[code] : 'common.error';
}
