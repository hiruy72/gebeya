import { render, screen } from '@testing-library/react-native';
import { Avatar } from '../ui/Avatar';

describe('Avatar', () => {
  it('renders initials fallback', () => {
    render(<Avatar name="Abebe Kebede" size={40} />);
    expect(screen.getByText('AK')).toBeTruthy();
  });
});
