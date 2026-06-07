import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Tabs } from '../components/ui/Tabs';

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

describe('Button Component', () => {
  it('renders children text', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument();
  });

  it('renders as a button element', () => {
    render(<Button>Test</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is disabled when isLoading is true', () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows aria-busy when loading', () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows loading spinner with sr-only text', () => {
    render(<Button isLoading>Submit</Button>);
    expect(screen.getByText('Loading')).toHaveClass('sr-only');
  });

  it('applies default variant classes', () => {
    render(<Button>Default</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-[#0050b3]');
  });

  it('applies destructive variant classes', () => {
    render(<Button variant="destructive">Delete</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-[#b00020]');
  });

  it('meets minimum touch target size (44px)', () => {
    render(<Button>Touch</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('min-h-[44px]');
  });
});

describe('Tabs Component', () => {
  const items = [
    { id: 'tab1', label: 'Tab 1', content: <div>Content 1</div> },
    { id: 'tab2', label: 'Tab 2', content: <div>Content 2</div> },
    { id: 'tab3', label: 'Tab 3', content: <div>Content 3</div> },
  ];

  it('renders all tab buttons', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    expect(screen.getByText('Tab 1')).toBeInTheDocument();
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
    expect(screen.getByText('Tab 3')).toBeInTheDocument();
  });

  it('has a tablist role with aria-label', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    const tablist = screen.getByRole('tablist');
    expect(tablist).toHaveAttribute('aria-label', 'Test tabs');
  });

  it('shows first tab content by default', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    expect(screen.getByText('Content 1')).toBeInTheDocument();
  });

  it('switches content when clicking a tab', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    fireEvent.click(screen.getByText('Tab 2'));
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  it('marks active tab with aria-selected=true', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');
  });

  it('sets tabIndex=0 on active tab and -1 on others', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" />);
    const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(tab1).toHaveAttribute('tabindex', '0');
    expect(tab2).toHaveAttribute('tabindex', '-1');
  });

  it('calls onTabChange when tab is clicked', () => {
    const handleChange = vi.fn();
    render(<Tabs items={items} ariaLabel="Test tabs" onTabChange={handleChange} />);
    fireEvent.click(screen.getByText('Tab 2'));
    expect(handleChange).toHaveBeenCalledWith('tab2');
  });

  it('uses defaultTab when provided', () => {
    render(<Tabs items={items} ariaLabel="Test tabs" defaultTab="tab2" />);
    expect(screen.getByText('Content 2')).toBeInTheDocument();
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(tab2).toHaveAttribute('aria-selected', 'true');
  });
});
