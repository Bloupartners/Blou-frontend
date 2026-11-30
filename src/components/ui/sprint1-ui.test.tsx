import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Alert, Pagination, Select, Textarea } from './index';

describe('Sprint 1 UI components', () => {
  it('disables Poprzednia on the first page and calls onChange with next page on Następna', () => {
    const handleChange = vi.fn();
    render(<Pagination page={1} totalPages={5} onChange={handleChange} />);

    const prevButton = screen.getByRole('button', { name: 'Poprzednia' });
    const nextButton = screen.getByRole('button', { name: 'Następna' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();
    expect(screen.getByText('Strona 1 z 5')).toBeInTheDocument();

    fireEvent.click(nextButton);
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith(2);
  });

  it('disables Następna on the last page', () => {
    const handleChange = vi.fn();
    render(<Pagination page={5} totalPages={5} onChange={handleChange} />);

    expect(screen.getByRole('button', { name: 'Następna' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Poprzednia' })).not.toBeDisabled();
  });

  it('renders Select label, options, and accessible error message', () => {
    render(
      <Select
        label="Kategoria"
        name="category"
        value=""
        onChange={vi.fn()}
        options={[
          { value: 'pizza', label: 'Pizza' },
          { value: 'asian', label: 'Azjatyckie' },
        ]}
        placeholder="Wybierz kategorię"
        error="Wybierz kategorię."
      />
    );

    const select = screen.getByLabelText('Kategoria');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Wybierz kategorię.');
  });

  it('renders Textarea character counter and error state', () => {
    render(
      <Textarea
        label="Opis produktu"
        name="description"
        value="Chrupiące bao z kurczakiem"
        onChange={vi.fn()}
        maxLength={2000}
        error="Opis jest za krótki."
      />
    );

    const textarea = screen.getByLabelText('Opis produktu');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/26\s*\/\s*2000/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Opis jest za krótki.');
  });

  it('renders error Alert with role="alert"', () => {
    render(<Alert variant="error">Nie udało się zapisać zmian.</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Nie udało się zapisać zmian.');
  });
});
