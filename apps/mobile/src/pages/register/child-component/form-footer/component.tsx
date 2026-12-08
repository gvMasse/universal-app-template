import { Text } from 'react-native';
import Button from '../../../../commons/button/component';
import { s } from '../../style';

interface Props {
  failure: string | null;
  submitting: boolean;
  submitLabel: string;
  submitTestID: string;
  onSubmit: () => void;
  switchLabel: string;
  onSwitch: () => void;
}

export default function FormFooter(props: Props) {
  return (
    <>
      {props.failure && (
        <Text accessibilityRole="alert" className={s.error}>
          {props.failure}
        </Text>
      )}
      <Button
        testID={props.submitTestID}
        title={props.submitLabel}
        loading={props.submitting}
        onPress={props.onSubmit}
      />
      <Button variant="ghost" title={props.switchLabel} onPress={props.onSwitch} />
    </>
  );
}
