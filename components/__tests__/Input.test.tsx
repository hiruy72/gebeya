import { render, screen } from '@testing-library/react-native';
import { Input } from '../ui/Input';

describe('Input', () => {
  it('renders label and value', () => {
    render(
      <Input label="Email" value="test@gebeya.et" onChangeText={jest.fn()} placeholder="you@email.com" />
    );
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByDisplayValue('test@gebeya.et')).toBeTruthy();
  });

  it('shows error message', () => {
    render(<Input label="Phone" value="" onChangeText={jest.fn()} error="Required" />);
    expect(screen.getByText('Required')).toBeTruthy();
  });
});
