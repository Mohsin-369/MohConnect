import { render, screen } from '@testing-library/react';
jest.mock('axios');
import App from './App';

test('renders MohConnect brand', () => {
  render(<App />);
  expect(screen.getAllByText(/mohconnect/i).length).toBeGreaterThan(0);
});