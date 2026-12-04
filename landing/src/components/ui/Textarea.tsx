import { useId, type ChangeEvent } from 'react';
import './Textarea.css';

export interface TextareaProps {
  label: string;
  name: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  id?: string;
  className?: string;
}

export function Textarea({
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  placeholder,
  rows = 4,
  maxLength = 2000,
  id,
  className = '',
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const counterId = `${textareaId}-counter`;
  const hasError = Boolean(error);
  const describedBy = [counterId, hasError ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={`ui-textarea-field ${className}`.trim()}>
      <label htmlFor={textareaId} className="ui-textarea-field__label">
        {label}
        {required && (
          <span aria-hidden="true" className="ui-textarea-field__required">
            *
          </span>
        )}
      </label>

      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={describedBy || undefined}
        className={`ui-textarea-field__control ${hasError ? 'ui-textarea-field__control--error' : ''}`.trim()}
      />

      <div className="ui-textarea-field__meta">
        {hasError ? (
          <p id={errorId} role="alert" className="ui-textarea-field__error">
            {error}
          </p>
        ) : (
          <span />
        )}

        <span id={counterId} className="ui-textarea-field__counter">
          {value.length} / {maxLength}
        </span>
      </div>
    </div>
  );
}
