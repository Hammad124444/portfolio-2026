import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { validate } from './components/ContactForm';
import { getMode, toggleMode } from './site/engine';

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

beforeAll(() => { window.scrollTo = () => {}; });

test('home shows the hero, the doors and the story from the data', () => {
  at('/');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hammad');
  expect(screen.getByRole('button', { name: 'Open the Blockchain door' })).toBeInTheDocument();
  expect(screen.getAllByText('Software Engineer, Full-Stack').length).toBeGreaterThan(0);
  expect(screen.getByText('Mobile Blockchain Developer')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /contact/i }).length).toBeGreaterThan(0);
});

test('hire me opens the step-by-step form', () => {
  vi.useFakeTimers();
  at('/');
  fireEvent.click(screen.getAllByRole('button', { name: /hire me/i })[0]);
  act(() => { vi.advanceTimersByTime(50); });
  expect(screen.getByRole('dialog', { name: 'Tell me what you need built.' })).toBeVisible();
  expect(screen.getByText('1 of 4')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /next/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Pick the option');
  vi.useRealTimers();
});

test('door, project and unknown pages render', () => {
  at('/door/blockchain');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Blockchain projects');
  expect(screen.getByRole('heading', { name: /Hivello/ })).toBeInTheDocument();
  at('/work/valueconn');
  expect(screen.getAllByRole('heading', { level: 1 }).at(-1)).toHaveTextContent('ValueConn');
  at('/nope');
  expect(screen.getByText('This page does not exist')).toBeInTheDocument();
});

test('form validation reports errors', () => {
  expect(validate({ name: '', email: 'bad', message: 'hi' })).toEqual({ name: expect.any(String), email: expect.any(String), message: expect.any(String) });
  expect(validate({ name: 'A', email: 'a@b.co', message: 'Hello there, friend' })).toEqual({});
  at('/contact');
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
  expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
});

test('light / dark mode toggles and is remembered', () => {
  localStorage.clear();
  const before = getMode();
  toggleMode();
  expect(getMode()).not.toBe(before);
  expect(localStorage.getItem('theme')).toBe(getMode());
});
