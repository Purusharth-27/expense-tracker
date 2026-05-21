import { render, screen } from '@testing-library/react';
import App from './App';

test('renders smart personal finance logo or text', () => {
  render(<App />);
  const textElement = screen.getByText(/Smarter personal finance/i);
  expect(textElement).toBeInTheDocument();
});
