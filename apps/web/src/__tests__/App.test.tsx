import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

function renderApp() {
  return render(<App />);
}

describe('App', () => {
  it('renders the hero heading', () => {
    renderApp();
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
  });

  it('renders skip-to-content link', () => {
    const { container } = renderApp();
    const skipLink = container.querySelector('a[href="#main-content"]');
    expect(skipLink).toBeTruthy();
  });

  it('has a main landmark with proper id', () => {
    renderApp();
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
  });

  it('has a banner (header) landmark', () => {
    renderApp();
    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
  });

  it('has a contentinfo (footer) landmark', () => {
    renderApp();
    const footers = screen.getAllByRole('contentinfo');
    expect(footers.length).toBeGreaterThanOrEqual(1);
  });

  it('renders 5 module cards on the landing page', () => {
    const { container } = renderApp();
    const moduleCards = container.querySelectorAll('.landing-module-card');
    expect(moduleCards.length).toBe(5);
  });

  it('renders the language switcher select', () => {
    renderApp();
    const langSelect = screen.getByRole('combobox');
    expect(langSelect).toBeInTheDocument();
    // Should have 4 language options
    const options = langSelect.querySelectorAll('option');
    expect(options.length).toBe(4);
  });
});
