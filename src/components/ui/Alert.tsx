import type { ReactNode } from 'react';
import './Alert.css';

export type AlertVariant = 'error' | 'success' | 'info';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const VARIANT_BADGES: Record<AlertVariant, string> = {
  error: '!',
  success: '✓',
  info: 'i',
};

export function Alert({ variant = 'info', title, children, className = '' }: AlertProps) {
  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`ui-alert ui-alert--${variant} ${className}`.trim()}
    >
      <span className="ui-alert__badge" aria-hidden="true">
        {VARIANT_BADGES[variant]}
      </span>

      <div className="ui-alert__body">
        {title && <p className="ui-alert__title">{title}</p>}
        <div className="ui-alert__content">{children}</div>
      </div>
    </div>
  );
}
