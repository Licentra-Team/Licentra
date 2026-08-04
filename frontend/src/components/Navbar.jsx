import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';

const Navbar = ({ isSidebarCollapsed, setIsSidebarCollapsed }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem('licentra_fontSize') || 'normal';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('licentra_theme') === 'dark';
  });
  const [animatingTheme, setAnimatingTheme] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [liveSearchData, setLiveSearchData] = useState([]);
  const searchRef = useRef(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const fetchSearchIndex = async () => {
      try {
        const [empRes, licRes, swRes, deptRes, venRes, userRes] = await Promise.allSettled([
          api.get('/employees'),
          api.get('/license'),
          api.get('/software'),
          api.get('/departments'),
          api.get('/vendors'),
          api.get('/users')
        ]);

        const items = [];

        // Modules
        const modules = [
          { id: 'm1', title: 'Dashboard', subtitle: 'Overview & Key Analytics', category: 'Module', path: '/dashboard', icon: '📈' },
          { id: 'm2', title: 'Licenses', subtitle: 'Manage Software Licenses', category: 'Module', path: '/licenses', icon: '🔑' },
          { id: 'm3', title: 'Assignments', subtitle: 'Employee License Allocations', category: 'Module', path: '/assignments', icon: '📋' },
          { id: 'm4', title: 'Employees', subtitle: 'Staff & Personnel Directory', category: 'Module', path: '/employees', icon: '👥' },
          { id: 'm5', title: 'Software', subtitle: 'Application Inventory', category: 'Module', path: '/software', icon: '💿' },
          { id: 'm6', title: 'Vendors', subtitle: 'Software Suppliers', category: 'Module', path: '/vendors', icon: '🏢' },
          { id: 'm7', title: 'Departments', subtitle: 'Organizational Units', category: 'Module', path: '/departments', icon: '🏛️' },
          { id: 'm8', title: 'Roles', subtitle: 'System Access Control', category: 'Module', path: '/roles', icon: '🔐' },
          { id: 'm9', title: 'Users', subtitle: 'User Accounts & Credentials', category: 'Module', path: '/users', icon: '👤' },
        ];
        items.push(...modules);

        // Employees
        if (empRes.status === 'fulfilled') {
          const list = Array.isArray(empRes.value?.data) ? empRes.value.data : (empRes.value?.data?.data || []);
          list.forEach(emp => {
            const name = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.employeeCode || 'Employee';
            items.push({
              id: `emp-${emp.employeeId || emp.id}`,
              title: name,
              subtitle: `${emp.designation || 'Employee'} ${emp.departmentName ? '• ' + emp.departmentName : ''}`,
              category: 'Employee',
              path: `/employees?search=${encodeURIComponent(name)}`,
              icon: '👥'
            });
          });
        }

        // Licenses
        if (licRes.status === 'fulfilled') {
          const list = Array.isArray(licRes.value?.data) ? licRes.value.data : (licRes.value?.data?.data || []);
          list.forEach(lic => {
            const name = lic.softwareName || lic.licenseKey || `License #${lic.licenseId}`;
            items.push({
              id: `lic-${lic.licenseId || lic.id}`,
              title: name,
              subtitle: `Key: ${lic.licenseKey || 'N/A'} • ${lic.licenseType || 'License'}`,
              category: 'License',
              path: `/licenses?search=${encodeURIComponent(name)}`,
              icon: '🔑'
            });
          });
        }

        // Software
        if (swRes.status === 'fulfilled') {
          const list = Array.isArray(swRes.value?.data) ? swRes.value.data : (swRes.value?.data?.data || []);
          list.forEach(sw => {
            items.push({
              id: `sw-${sw.softwareId || sw.id}`,
              title: sw.softwareName,
              subtitle: `${sw.vendorName ? 'Vendor: ' + sw.vendorName + ' • ' : ''}${sw.category || 'Application'}`,
              category: 'Software',
              path: `/software?search=${encodeURIComponent(sw.softwareName)}`,
              icon: '💿'
            });
          });
        }

        // Departments
        if (deptRes.status === 'fulfilled') {
          const list = Array.isArray(deptRes.value?.data) ? deptRes.value.data : (deptRes.value?.data?.data || []);
          list.forEach(dept => {
            items.push({
              id: `dept-${dept.departmentId || dept.id}`,
              title: dept.departmentName,
              subtitle: dept.description || 'Department Unit',
              category: 'Department',
              path: `/departments?search=${encodeURIComponent(dept.departmentName)}`,
              icon: '🏛️'
            });
          });
        }

        // Vendors
        if (venRes.status === 'fulfilled') {
          const list = Array.isArray(venRes.value?.data) ? venRes.value.data : (venRes.value?.data?.data || []);
          list.forEach(ven => {
            items.push({
              id: `ven-${ven.vendorId || ven.id}`,
              title: ven.vendorName,
              subtitle: ven.contactEmail || 'Software Vendor',
              category: 'Vendor',
              path: `/vendors?search=${encodeURIComponent(ven.vendorName)}`,
              icon: '🏢'
            });
          });
        }

        // Users
        if (userRes.status === 'fulfilled') {
          const list = Array.isArray(userRes.value?.data) ? userRes.value.data : (userRes.value?.data?.data || []);
          list.forEach(u => {
            items.push({
              id: `usr-${u.userId || u.id}`,
              title: u.username,
              subtitle: `Role: ${u.role || 'User'}`,
              category: 'User',
              path: `/users?search=${encodeURIComponent(u.username)}`,
              icon: '👤'
            });
          });
        }

        setLiveSearchData(items);
      } catch (e) {
        console.error('Failed to construct live search index:', e);
      }
    };

    if (user) {
      fetchSearchIndex();
    }
  }, [user]);

  useEffect(() => {
    const html = document.documentElement;
    if (fontSize === 'small') {
      html.style.fontSize = '12px';
    } else if (fontSize === 'large') {
      html.style.fontSize = '16px';
    } else {
      html.style.fontSize = '14px';
    }
    localStorage.setItem('licentra_fontSize', fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('licentra_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('licentra_theme', 'light');
    }
  }, [isDarkMode]);

  // Close search & profile dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    document.body.classList.add('theme-transitioning');
    setAnimatingTheme(true);
    setIsDarkMode(!isDarkMode);
    setTimeout(() => {
      setAnimatingTheme(false);
      document.body.classList.remove('theme-transitioning');
    }, 600);
  };

  const filteredResults = searchQuery.trim() === '' ? [] : liveSearchData.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.subtitle && item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectResult = (path) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(path);
  };

  if (!user) return null;

  return (
    <div className="top-navbar">
      <div className="navbar-left">
        <div style={{ fontWeight: 'bold', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ background: 'var(--accent-gradient)', width: '30px', height: '30px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>L</div>
          <span className={`navbar-brand-text ${isSidebarCollapsed ? 'collapsed' : 'expanded'}`}>LICENTRA <span style={{ fontSize: '0.6rem', color: 'var(--accent-primary)', verticalAlign: 'middle', marginLeft: '2px' }}>LICENSE HUB</span></span>
        </div>

        {/* Hamburger Toggle */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0.25rem',
            width: '32px',
            height: '32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px'
          }}
          title="Toggle Sidebar"
        >
          <span style={{
            width: '24px',
            height: '2px',
            background: 'var(--navbar-text)',
            borderRadius: '2px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            transformOrigin: 'right center',
            transform: isSidebarCollapsed ? 'translateY(8px) rotate(-45deg) scaleX(0.5)' : 'translateY(0) rotate(0) scaleX(1)'
          }} />
          <span style={{
            width: '24px',
            height: '2px',
            background: 'var(--navbar-text)',
            borderRadius: '2px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            opacity: 1
          }} />
          <span style={{
            width: '24px',
            height: '2px',
            background: 'var(--navbar-text)',
            borderRadius: '2px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            transformOrigin: 'right center',
            transform: isSidebarCollapsed ? 'translateY(-8px) rotate(45deg) scaleX(0.5)' : 'translateY(0) rotate(0) scaleX(1)'
          }} />
        </button>

        {/* Home Button */}
        <button
          className="navbar-home-btn"
          onClick={() => navigate('/')}
          title="Go to Dashboard"
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            color: 'white',
            cursor: 'pointer',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
            marginLeft: '0.25rem'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </button>
      </div>

      {/* Interactive Search Bar */}
      <div ref={searchRef} className={`navbar-search-container ${!isSidebarCollapsed ? 'sidebar-expanded' : ''}`}>
        <input 
          type="text" 
          placeholder="Search Application or People Here..." 
          className="search-bar"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsSearchOpen(true);
          }}
          onFocus={() => setIsSearchOpen(true)}
          style={{ width: '100%' }}
        />
        <button 
          className="mobile-search-trigger"
          onClick={() => setIsSidebarCollapsed(true)}
          title="Search"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'white',
            fontSize: '1.2rem',
            cursor: 'pointer',
            padding: '0.25rem 0.5rem',
            display: 'none'
          }}
        >
          🔍
        </button>

        {/* Search Results Dropdown */}
        {isSearchOpen && searchQuery.trim() !== '' && (
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            right: 0,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1000,
            maxHeight: '320px',
            overflowY: 'auto',
            backdropFilter: 'blur(16px)',
            padding: '0.5rem 0'
          }}>
            {filteredResults.length > 0 ? (
              filteredResults.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectResult(item.path)}
                  style={{
                    padding: '0.65rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                    fontSize: '0.875rem',
                    borderBottom: '1px solid var(--border-color)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.12)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                    <div>
                      <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{item.title}</div>
                      {item.subtitle && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.subtitle}</div>
                      )}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.65rem', padding: '0.2rem 0.5rem', background: 'rgba(249, 115, 22, 0.15)', color: 'var(--accent-primary)', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                    {item.category}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                No employees, licenses, or applications found matching "{searchQuery}"
              </div>
            )}
          </div>
        )}
      </div>

      <div className="navbar-right">
        <div className="navbar-font-controls">
          <button
            className={`btn-icon ${fontSize === 'small' ? 'active' : ''}`}
            onClick={() => setFontSize('small')}
            style={{ border: 'none', background: fontSize === 'small' ? 'rgba(255,255,255,0.2)' : 'transparent' }}
          >A-</button>
          <button
            className={`btn-icon ${fontSize === 'normal' ? 'active' : ''}`}
            onClick={() => setFontSize('normal')}
            style={{ border: 'none', background: fontSize === 'normal' ? 'rgba(255,255,255,0.2)' : 'transparent' }}
          >A</button>
          <button
            className={`btn-icon ${fontSize === 'large' ? 'active' : ''}`}
            onClick={() => setFontSize('large')}
            style={{ border: 'none', background: fontSize === 'large' ? 'rgba(255,255,255,0.2)' : 'transparent' }}
          >A+</button>
        </div>

        {/* Dark mode toggle */}
        <button
          className={`btn-icon ${animatingTheme ? 'theme-toggle-anim' : ''}`}
          style={{ border: 'none', background: 'transparent', fontSize: '1.2rem' }}
          onClick={toggleTheme}
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>

        {/* Interactive Profile & About Badge */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <div
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              padding: '0.25rem 0.5rem',
              borderRadius: '8px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ textAlign: 'right', lineHeight: '1.2' }} className="navbar-user-info">
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{user.username || 'User'}</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--accent-primary)', fontWeight: '700', textTransform: 'uppercase' }}>{user.role || 'User'}</div>
            </div>
            <div style={{ background: 'var(--accent-gradient)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem', color: 'white', boxShadow: '0 4px 10px rgba(249, 115, 22, 0.3)' }}>
              {user.username ? user.username.substring(0, 2).toUpperCase() : 'U'}
            </div>
          </div>

          {/* About / Profile Popover Menu */}
          {isProfileOpen && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 12px)',
              right: 0,
              width: '280px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000,
              backdropFilter: 'blur(16px)',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out'
            }}>
              {/* Header */}
              <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(249, 115, 22, 0.05)' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{user.role || 'User Role'}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {user.email || 'Missing Email (Please Restart Backend)'}
                </div>
                {user.employeeId && (
                  <div style={{ fontSize: '0.70rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Emp ID: {user.employeeId}
                  </div>
                )}
                <div style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.2rem 0.5rem', background: '#dcfce7', color: '#15803d', borderRadius: '20px', fontSize: '0.65rem', fontWeight: 'bold' }}>
                  ● Active Session
                </div>
              </div>

              {/* About Platform Stats */}
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>About Licentra</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>System Version</span>
                  <span style={{ fontWeight: '600' }}>v2.4.0 (Enterprise)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Tech Stack</span>
                  <span style={{ fontWeight: '600' }}>React + .NET 8 API</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>License Engine</span>
                  <span style={{ color: '#16a34a', fontWeight: '600' }}>Optimal</span>
                </div>
              </div>

              {/* Actions */}
              <div style={{ padding: '0.5rem' }}>
                <div
                  onClick={() => { setIsProfileOpen(false); navigate('/auditlogs'); }}
                  style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span>🛡️</span> Security & Audit Log
                </div>
                <div
                  onClick={logout}
                  style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', fontWeight: '600', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span>🚪</span> Sign Out
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
