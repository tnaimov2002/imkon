import { useState, type ReactNode, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  icon?: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  /** Label for the tablist (required for accessibility) */
  ariaLabel: string;
  /** Default active tab id */
  defaultTab?: string;
  /** Controlled active tab */
  activeTab?: string;
  /** Called when active tab changes */
  onTabChange?: (tabId: string) => void;
  className?: string;
}

export function Tabs({
  items,
  ariaLabel,
  defaultTab,
  activeTab: controlledTab,
  onTabChange,
  className,
}: TabsProps) {
  const [internalTab, setInternalTab] = useState(
    defaultTab ?? items[0]?.id ?? '',
  );

  const activeTab = controlledTab ?? internalTab;

  const handleTabChange = (tabId: string) => {
    if (!controlledTab) setInternalTab(tabId);
    onTabChange?.(tabId);
  };

  const handleKeyDown = (e: KeyboardEvent, index: number) => {
    let newIndex = index;
    if (e.key === 'ArrowRight') {
      newIndex = (index + 1) % items.length;
    } else if (e.key === 'ArrowLeft') {
      newIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      newIndex = 0;
    } else if (e.key === 'End') {
      newIndex = items.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const newTab = items[newIndex];
    if (newTab) {
      handleTabChange(newTab.id);
      // Focus the newly selected tab button
      const tabEl = document.getElementById(`tab-${newTab.id}`);
      tabEl?.focus();
    }
  };

  return (
    <div className={className}>
      {/* Tab list */}
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex rounded-lg bg-gray-100 p-1 gap-1"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => handleTabChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-colors min-h-[44px]',
                isActive
                  ? 'bg-white text-[#0050b3] shadow-sm'
                  : 'text-gray-600 hover:text-gray-900',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
      {/* Tab panels */}
      {items.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <div
            key={item.id}
            id={`tabpanel-${item.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${item.id}`}
            tabIndex={0}
            hidden={!isActive}
            className="mt-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] rounded-lg"
          >
            {isActive && item.content}
          </div>
        );
      })}
    </div>
  );
}
