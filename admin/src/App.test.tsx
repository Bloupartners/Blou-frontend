import '@testing-library/jest-dom/vitest';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import {
  ACCOUNTS_STORAGE_KEY,
  INACTIVITY_LIMIT_MS,
  SESSION_STORAGE_KEY,
  readValidSession,
} from './utils/authStorage';
import { ADMIN_THEMES, THEME_CONFIG_STORAGE_KEY } from './utils/themeStorage';

describe('Blou Admin auth gate, 15-minute session timeout, and 10-theme picker', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('requires registering first, then logging in to view admin dashboard data', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Register Administrator' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('FULL NAME'), { target: { value: 'Daniel Test' } });
    fireEvent.change(screen.getByLabelText('WORK EMAIL'), { target: { value: 'daniel@blou.pl' } });
    fireEvent.change(screen.getByLabelText('PASSWORD'), { target: { value: 'StrongPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /Register Administrator Account/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    });
    expect(window.localStorage.getItem(ACCOUNTS_STORAGE_KEY)).toContain('daniel@blou.pl');
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();

    fireEvent.change(screen.getByLabelText('PASSWORD'), { target: { value: 'StrongPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /Log In to Admin Dashboard/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Good (morning|afternoon|evening),\s*Daniel/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Active Clientele')).toBeInTheDocument();
    expect(screen.getByText('Active Partners')).toBeInTheDocument();
    expect(screen.getByText('Total Sales / Orders')).toBeInTheDocument();
  });

  it('expires remembered sessions after 15 minutes of inactivity', () => {
    const now = 1_700_000_000_000;
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        accountId: 'adm-1',
        email: 'daniel@blou.pl',
        fullName: 'Daniel Test',
        roleTitle: 'Admin',
        loggedInAt: now - INACTIVITY_LIMIT_MS - 1000,
        lastActivityAt: now - INACTIVITY_LIMIT_MS - 1000,
      })
    );

    const res = readValidSession(now);
    expect(res.session).toBeNull();
    expect(res.expired).toBe(true);
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('opens the 10-theme picker, switches themes, and exposes per-theme background upload', async () => {
    const now = Date.now();
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        accountId: 'adm-1',
        email: 'daniel@blou.pl',
        fullName: 'Daniel Test',
        roleTitle: 'Operations Administrator',
        loggedInAt: now,
        lastActivityAt: now,
      })
    );

    render(<App />);

    const themeBtn = await screen.findByRole('button', { name: 'Theme Picker' });
    fireEvent.click(themeBtn);

    expect(
      screen.getByRole('heading', { name: /Theme Picker & Wallpapers/i })
    ).toBeInTheDocument();

    for (const theme of ADMIN_THEMES) {
      expect(
        screen.getByRole('button', { name: `Select ${theme.name} theme` })
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText(`Upload background image for ${theme.name}`)
      ).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Select Gold theme' }));
    expect(document.documentElement.getAttribute('data-admin-theme')).toBe('gold');
    expect(window.localStorage.getItem(THEME_CONFIG_STORAGE_KEY)).toContain('"gold"');

    fireEvent.click(screen.getByRole('button', { name: 'Select White theme' }));
    expect(document.documentElement.getAttribute('data-admin-theme')).toBe('white');
    expect(window.localStorage.getItem(THEME_CONFIG_STORAGE_KEY)).toContain('"white"');
  });
});
