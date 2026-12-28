import type { Meta, StoryObj } from '@app/storybook/types';
import type { Toast as ToastData } from '../../utils/toast-queue';
import Toast from './component';

const toast: ToastData = { id: 1, tone: 'success', message: 'Item added.', duration: 60_000 };

const meta = {
  title: 'Toast',
  component: Toast,
  args: { toast, onDismiss: () => undefined }
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};

export const Info: Story = {
  args: { toast: { ...toast, tone: 'info', message: 'A new version is available.' } }
};

export const Warning: Story = {
  args: { toast: { ...toast, tone: 'warning', message: 'You are offline.' } }
};

export const ErrorWithAction: Story = {
  args: {
    toast: {
      ...toast,
      tone: 'error',
      message: 'The item was not saved.',
      action: { label: 'Retry', onPress: () => undefined }
    }
  }
};
