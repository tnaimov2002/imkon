import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import App from '../App';

expect.extend(toHaveNoViolations);

describe('Accessibility (axe-core)', () => {
  it('Homepage has no accessibility violations', async () => {
    const { container } = render(<App />);

    const results = await axe(container, {
      rules: {
        // Allow missing skip link region (it uses sr-only which axe can see)
        region: { enabled: true },
      },
    });

    expect(results).toHaveNoViolations();
  });
});
