import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import Navbar from './Navbar';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn().mockImplementation((url) => {
      if (url === '/software') {
        return Promise.resolve({ data: [{ softwareId: 1, softwareName: 'Adobe Creative Cloud', version: '2024' }] });
      }
      if (url === '/employees') {
        return Promise.resolve({ data: [{ employeeId: 1, fullName: 'John Doe', email: 'john@example.com' }] });
      }
      if (url === '/license') {
        return Promise.resolve({ data: [{ licenseId: 1, licenseKey: 'LIC-12345' }] });
      }
      return Promise.resolve({ data: [] });
    }),
  },
}));

const mockUser = { username: 'admin', role: 'System Administrator' };
const mockLogout = vi.fn();

const renderNavbar = () => {
  return render(
    <AuthContext.Provider value={{ user: mockUser, logout: mockLogout }}>
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    </AuthContext.Provider>
  );
};

describe('Navbar Component Unit Tests', () => {
  it('renders brand name and search bar', () => {
    renderNavbar();
    expect(screen.getByText('LICENTRA')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search Application or People Here/i)).toBeInTheDocument();
  });

  it('handles font size scaling buttons (A-, A, A+)', () => {
    renderNavbar();
    const btnSmall = screen.getByText('A-');
    const btnNormal = screen.getByText('A');
    const btnLarge = screen.getByText('A+');

    fireEvent.click(btnSmall);
    expect(document.documentElement.style.fontSize).toBe('12px');

    fireEvent.click(btnLarge);
    expect(document.documentElement.style.fontSize).toBe('16px');

    fireEvent.click(btnNormal);
    expect(document.documentElement.style.fontSize).toBe('14px');
  });

  it('toggles dark mode theme when theme button is clicked', () => {
    renderNavbar();
    const themeBtn = screen.getByText('🌙');

    fireEvent.click(themeBtn);
    expect(document.body.classList.contains('dark-theme')).toBe(true);

    const sunBtn = screen.getByText('☀️');
    fireEvent.click(sunBtn);
    expect(document.body.classList.contains('dark-theme')).toBe(false);
  });

  it('opens and filters dropdown when typing in search bar', async () => {
    renderNavbar();
    const searchInput = screen.getByPlaceholderText(/Search Application or People Here/i);

    fireEvent.change(searchInput, { target: { value: 'Adobe' } });
    await waitFor(() => {
      expect(screen.getByText('Adobe Creative Cloud')).toBeInTheDocument();
    });
  });

  it('filters module options when searching for module names', async () => {
    renderNavbar();
    const searchInput = screen.getByPlaceholderText(/Search Application or People Here/i);

    fireEvent.change(searchInput, { target: { value: 'Assignments' } });
    await waitFor(() => {
      expect(screen.getAllByText(/Assignments/i).length).toBeGreaterThan(0);
    });

    fireEvent.change(searchInput, { target: { value: 'Licenses' } });
    await waitFor(() => {
      expect(screen.getAllByText(/Licenses/i).length).toBeGreaterThan(0);
    });

    fireEvent.change(searchInput, { target: { value: 'Users' } });
    await waitFor(() => {
      expect(screen.getAllByText(/Users/i).length).toBeGreaterThan(0);
    });
  });

  it('opens About/Profile popover when Admin badge is clicked', () => {
    renderNavbar();
    const adminBadge = screen.getByText('AD');

    fireEvent.click(adminBadge);
    expect(screen.getAllByText('System Administrator').length).toBeGreaterThan(0);
    expect(screen.getByText(/v2.4.0/i)).toBeInTheDocument();
  });

  it('triggers logout function when Logout button is clicked', () => {
    renderNavbar();
    const adminBadge = screen.getByText('AD');
    fireEvent.click(adminBadge);

    const logoutBtn = screen.getByText(/Sign Out/i);

    fireEvent.click(logoutBtn);
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
