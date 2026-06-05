import { render, screen } from '@testing-library/react-native';
import { Badge } from '../ui/Badge';

describe('Badge', () => {
  it('renders label text', () => {
    render(<Badge tone="success">Verified</Badge>);
    expect(screen.getByText('Verified')).toBeTruthy();
  });
});
