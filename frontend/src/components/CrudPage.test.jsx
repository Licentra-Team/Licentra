import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import CrudPage from './CrudPage';
import { AuthContext } from '../contexts/AuthContext';

// Mock anime.js to prevent animation errors during tests
vi.mock('animejs', () => ({
  default: () => ({}),
}));

const mockUser = { role: 'admin', username: 'admin' };

describe('CrudPage Component', () => {
  it('renders the title correctly', () => {
    const columns = [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
    ];
    
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <BrowserRouter>
          <CrudPage title="Test Departments" endpoint="/test" columns={columns} />
        </BrowserRouter>
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('Test Departments')).toBeInTheDocument();
  });

  it('renders column headers correctly', () => {
    const columns = [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
    ];
    
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <BrowserRouter>
          <CrudPage title="Test" endpoint="/test" columns={columns} />
        </BrowserRouter>
      </AuthContext.Provider>
    );
    
    expect(screen.getAllByText('ID').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Name').length).toBeGreaterThan(0);
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });
  
  it('shows loading state initially', () => {
    const columns = [{ key: 'id', label: 'ID' }];
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <BrowserRouter>
          <CrudPage title="Test" endpoint="/test" columns={columns} />
        </BrowserRouter>
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});

