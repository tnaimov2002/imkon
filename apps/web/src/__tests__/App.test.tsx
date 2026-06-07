import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App';

function renderApp() {
  return render(<App />);
}

describe('App — Landing Page', () => {
  it('renders the Suspense loading fallback initially', () => {
    renderApp();
    const loader = screen.getByRole('status');
    expect(loader).toBeInTheDocument();
  });

  it('renders skip-to-content link', () => {
    const { container } = renderApp();
    const skipLink = container.querySelector('a[href="#main-content"]');
    expect(skipLink).toBeTruthy();
  });

  it('renders the landing page content after lazy load', async () => {
    renderApp();
    // Wait for lazy-loaded LandingPage to render
    await waitFor(() => {
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('has a banner (header) landmark after load', async () => {
    renderApp();
    await waitFor(() => {
      const banner = screen.getByRole('banner');
      expect(banner).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('has a contentinfo (footer) landmark after load', async () => {
    renderApp();
    await waitFor(() => {
      const footers = screen.getAllByRole('contentinfo');
      expect(footers.length).toBeGreaterThanOrEqual(1);
    }, { timeout: 5000 });
  });

  it('has a main landmark after load', async () => {
    renderApp();
    await waitFor(() => {
      const main = screen.getByRole('main');
      expect(main).toHaveAttribute('id', 'main-content');
    }, { timeout: 5000 });
  });

  it('renders 5 module cards on the landing page', async () => {
    const { container } = renderApp();
    await waitFor(() => {
      const moduleCards = container.querySelectorAll('.landing-module-card');
      expect(moduleCards.length).toBe(5);
    }, { timeout: 5000 });
  });

  it('renders the language switcher', async () => {
    renderApp();
    await waitFor(() => {
      const langSelect = screen.getByRole('combobox');
      expect(langSelect).toBeInTheDocument();
      const options = langSelect.querySelectorAll('option');
      expect(options.length).toBe(4);
    }, { timeout: 5000 });
  });
});
