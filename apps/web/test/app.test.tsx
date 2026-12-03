import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../src/app/App.tsx';

test('renders the app shell', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeTruthy();
});
