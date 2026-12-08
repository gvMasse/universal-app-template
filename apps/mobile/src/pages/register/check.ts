import { loginInput, registerInput } from '@app/api/shared';

export const loginSchema = loginInput;

export const registerSchema = registerInput.omit({ locale: true });
