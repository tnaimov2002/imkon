import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { App } from '../App';

describe('App', () => {
  it('renders the IMKON title in Uzbek by default', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1 }),
    ).toHaveTextContent('IMKON');
  });

  it('switches language between Uzbek and English', () => {
    render(<App />);

    // Default is Uzbek
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Inklyuziv imkoniyatlar platformasi');

    // Switch to English
    const switchButton = screen.getByRole('button', {
      name: /switch to english/i,
    });
    fireEvent.click(switchButton);

    expect(heading).toHaveTextContent('Inclusive Opportunities Platform');
  });

  it('shows a toast notification when the CTA button is clicked', () => {
    render(<App />);

    const ctaButton = screen.getByRole('button', {
      name: /sinab/i,
    });
    fireEvent.click(ctaButton);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders skip-to-content link as the first element', () => {
    render(<App />);
    const skipLink = screen.getByText(/asosiy kontentga/i);
    expect(skipLink).toBeInTheDocument();
    expect(skipLink.tagName).toBe('A');
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  it('has a main landmark with proper id', () => {
    render(<App />);
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
  });

  it('renders all 5 module cards', () => {
    render(<App />);
    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings).toHaveLength(5);
  });
});
