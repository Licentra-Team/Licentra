import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';
import { AuthContext } from '../contexts/AuthContext';

vi.mock('animejs', () => {
  const fn = () => ({});
  fn.stagger = () => () => {};
  return { default: fn };
});

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  BarChart: ({ children }) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => null,
  XAxis: ({ children }) => <div>{children}</div>,
  YAxis: ({ children }) => <div>{children}</div>,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Label: () => null,
  Legend: () => null,
  AreaChart: ({ children }) => <div data-testid="area-chart">{children}</div>,
  Area: () => null,
}));

describe('Dashboard Component Unit Tests', () => {
  const mockUser = { role: 'admin', username: 'admin' };

  it('renders hero banner and stats cards correctly', () => {
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Manage Software/i)).toBeInTheDocument();
    expect(screen.getByText('SOFTWARE CATALOG')).toBeInTheDocument();
    expect(screen.getByText('TOTAL LICENSES')).toBeInTheDocument();
    expect(screen.getByText('SEAT ALLOCATION')).toBeInTheDocument();
    expect(screen.getByText('COMPLIANCE RISKS')).toBeInTheDocument();
  });

  it('renders analytics charts section', () => {
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('area-chart')).toBeInTheDocument();
  });
});

