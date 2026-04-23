import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';

describe('Badge Component', () => {
  it('renders children text', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies default variant classes', () => {
    const { container } = render(<Badge>Default</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('bg-gray-100');
  });

  it('applies success variant classes', () => {
    const { container } = render(<Badge variant="success">OK</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('bg-green-100');
  });

  it('applies error variant classes', () => {
    const { container } = render(<Badge variant="error">Error</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('bg-red-100');
  });

  it('applies size sm by default', () => {
    const { container } = render(<Badge>Small</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('text-xs');
  });

  it('applies size md when specified', () => {
    const { container } = render(<Badge size="md">Medium</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('text-sm');
  });

  it('renders as a span element', () => {
    const { container } = render(<Badge>Test</Badge>);
    expect(container.firstChild?.nodeName).toBe('SPAN');
  });

  it('accepts custom className', () => {
    const { container } = render(<Badge className="custom-class">Test</Badge>);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('custom-class');
  });
});

describe('Avatar Component', () => {
  it('renders initials from alt text when no src', () => {
    render(<Avatar alt="John Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders single initial for single name', () => {
    render(<Avatar alt="Admin" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders custom fallback text', () => {
    render(<Avatar alt="User" fallback="?" />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('uses role="img" for fallback avatar', () => {
    render(<Avatar alt="Test User" />);
    const avatar = screen.getByRole('img');
    expect(avatar).toHaveAttribute('aria-label', 'Test User');
  });

  it('renders img tag when src is provided', () => {
    const { container } = render(<Avatar alt="Photo" src="https://example.com/photo.jpg" />);
    const img = container.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('alt')).toBe('Photo');
  });

  it('applies correct size class for sm', () => {
    render(<Avatar alt="Small" size="sm" />);
    const avatar = screen.getByRole('img');
    expect(avatar.className).toContain('h-8');
  });

  it('applies correct size class for lg', () => {
    render(<Avatar alt="Large" size="lg" />);
    const avatar = screen.getByRole('img');
    expect(avatar.className).toContain('h-12');
  });

  it('extracts max 2 initials from long names', () => {
    render(<Avatar alt="Abu Bakr Muhammad" />);
    expect(screen.getByText('AB')).toBeInTheDocument();
  });
});

describe('Skeleton Component', () => {
  it('renders a div with animate-pulse', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain('animate-pulse');
  });

  it('accepts custom className', () => {
    const { container } = render(<Skeleton className="h-10 w-10 rounded-full" />);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain('rounded-full');
  });
});
