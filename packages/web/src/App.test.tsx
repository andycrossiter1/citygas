import { render, screen } from '@testing-library/react';
import { App } from './App';
describe('App', () => {
  it('renders workspace heading', () => {
    render(<App />);
    expect(screen.getByText('Second Portal -Stage 1')).toBeTruthy();
  });
});
