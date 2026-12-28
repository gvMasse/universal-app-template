import type { Meta, StoryObj } from '@app/storybook/types';
import Button from './component';

const meta = {
  title: 'Button',
  component: Button,
  args: { title: 'Save', onPress: () => undefined }
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Ghost: Story = { args: { variant: 'ghost' } };

export const WithIcon: Story = { args: { icon: 'add' } };

export const Loading: Story = { args: { loading: true } };

export const Disabled: Story = { args: { disabled: true } };
