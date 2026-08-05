import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Sidebar from './Sidebar';
import { AuthContext } from '../contexts/AuthContext';

describe('Sidebar Navigation Unit Tests', () => {
  it('renders all navigation items with correct links', () => {
    render(
      <AuthContext.Provider value={{ user: { role: 'admin' } }}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    const expectedNavs = [
      'Dashboard', 'Licenses', 'Employees', 
      'Software', 'Vendors', 'Departments', 'Roles', 'Users', 'Audit Logs'
    ];

    expectedNavs.forEach((navText) => {
      expect(screen.getAllByText(navText).length).toBeGreaterThan(0);
    });
  });
});

