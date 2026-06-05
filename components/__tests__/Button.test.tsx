import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../ui/Button';

describe('Button', () => {
  it('renders title and handles press', () => {
    const onPress = jest.fn();
    render(<Button title="Continue" onPress={onPress} />);
    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('disables press when loading', () => {
    const onPress = jest.fn();
    render(<Button title="Save" onPress={onPress} loading />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
