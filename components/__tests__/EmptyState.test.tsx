import { render, screen } from '@testing-library/react-native';
import { EmptyState } from '../ui/EmptyState';

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No posts" description="Follow sellers to see their listings." />);
    expect(screen.getByText('No posts')).toBeTruthy();
    expect(screen.getByText('Follow sellers to see their listings.')).toBeTruthy();
  });
});
