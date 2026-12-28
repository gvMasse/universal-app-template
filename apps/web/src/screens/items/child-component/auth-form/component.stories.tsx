import type { Meta, StoryObj } from '@app/storybook/types';
import { ApiProvider } from '@/services/trpc';
import AuthForm from './component';

const meta = {
  title: 'Sign-in form',
  component: AuthForm,
  decorators: [
    Story => (
      <ApiProvider>
        <Story />
      </ApiProvider>
    )
  ]
} satisfies Meta<typeof AuthForm>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
