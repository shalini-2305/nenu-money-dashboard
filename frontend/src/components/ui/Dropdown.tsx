import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

export type DropdownSize = 'sm' | 'md';

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  prefix?: string;
  icon?: LucideIcon;
  size?: DropdownSize;
  disabled?: boolean;
  align?: 'left' | 'right';
  className?: string;
  menuClassName?: string;
}

const TRIGGER_SIZE_CLASSES: Record<DropdownSize, string> = {
  sm: 'h-8 gap-1.5 rounded-xl px-2.5 text-xs',
  md: 'h-9 gap-2 rounded-xl px-3.5 text-sm',
};

export function Dropdown({
  value,
  options,
  onChange,
  ariaLabel,
  prefix,
  icon: Icon,
  size = 'md',
  disabled = false,
  align = 'left',
  className = '',
  menuClassName = '',
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption?.label ?? value;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    setOpen(false);
    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${className}`.trim()}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex w-full cursor-pointer items-center justify-between border border-[var(--border)] bg-[var(--bg-card)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-xs)] transition-all duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-mist-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-1 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${
          open ? 'border-[var(--violet)] ring-2 ring-[var(--violet-soft)]' : ''
        } ${TRIGGER_SIZE_CLASSES[size]}`}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {Icon && (
            <Icon
              className={`${
                size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
              } shrink-0 text-[var(--text-muted)]`}
              aria-hidden="true"
            />
          )}
          {prefix && (
            <span className="font-normal text-[var(--text-muted)]">{prefix}</span>
          )}
          <span className="truncate">{displayLabel}</span>
        </span>
        <ChevronDown
          className={`${
            size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
          } shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
            open ? 'rotate-180 text-[var(--violet)]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-50 mt-1.5 max-h-64 min-w-full overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-1.5 shadow-[var(--shadow-lg)] focus:outline-none ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${menuClassName}`.trim()}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-1.5 text-left transition-colors ${
                    size === 'sm' ? 'text-xs' : 'text-sm'
                  } ${
                    isSelected
                      ? 'bg-[var(--violet-tint)] font-semibold text-[var(--violet)]'
                      : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[var(--violet)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
