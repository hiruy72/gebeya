import { render, screen } from '@testing-library/react-native';
import { LoadingSpinner } from '../ui/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with optional message', () => {
    render(<LoadingSpinner message="Loading feed…" />);
    expect(screen.getByText('Loading feed…')).toBeTruthy();
  });
});
