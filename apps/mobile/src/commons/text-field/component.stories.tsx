import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@app/storybook/types';
import TextField from './component';

function Controlled({ value: initial, ...props }: ComponentProps<typeof TextField>) {
  const [value, setValue] = useState(initial);
  return <TextField {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Text field',
  component: TextField,
  args: { label: 'E-mail', value: '', onChange: () => undefined },
  render: args => <Controlled {...args} />
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { placeholder: 'you@example.com' } };

export const Filled: Story = { args: { value: 'demo@example.com' } };

export const WithError: Story = {
  args: { value: 'demo@', error: 'Enter a valid e-mail address.' }
};
