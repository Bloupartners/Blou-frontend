import { useId, type ChangeEvent } from 'react';
import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

export function Select({
  label,
  name,
  value,
  options,
  onChange,
  error,
  required = false,
  disabled = false,
  placeholder,
  id,
  className = '',
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const hasError = Boolean(error);

  return (
    <div className={`ui-select-field ${className}`.trim()}>
      <label htmlFor={selectId} className="ui-select-field__label">
        {label}
        {required && (
          <span aria-hidden="true" className="ui-select-field__required">
            *
          </span>
        )}
      </label>

      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={`ui-select-field__control ${hasError ? 'ui-select-field__control--error' : ''}`.trim()}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hasError && (
        <p id={errorId} role="alert" className="ui-select-field__error">
          {error}
        </p>
      )}
    </div>
  );
}
