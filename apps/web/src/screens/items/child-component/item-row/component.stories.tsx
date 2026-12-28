import type { Meta, StoryObj } from '@app/storybook/types';
import ItemRow from './component';

const meta = {
  title: 'Item row',
  component: ItemRow,
  args: {
    item: { id: '1', title: 'Water the plants', createdAt: new Date('2026-01-05') },
    disabled: false,
    onRemove: () => undefined
  }
} satisfies Meta<typeof ItemRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };
