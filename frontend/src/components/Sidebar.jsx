import React, { useContext, useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const auth = useContext(AuthContext);
  const user = auth ? auth.user : null;
  const userRole = auth ? (user?.role?.toLowerCase() || '') : 'admin';
  const isAdmin = !auth || userRole.includes('admin');
  const isManager = !auth || userRole.includes('manager') || isAdmin;

  const location = useLocation();
  const [rotationAngle, setRotationAngle] = useState(0);
  const [activeHover, setActiveHover] = useState(null);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: '📈' },
    { name: 'Assigned', path: '/assigned', icon: '📥' },
    { name: 'Employees', path: '/employees', icon: '👥' },
    { name: 'Software', path: '/software', icon: '💿' },
    { name: 'Departments', path: '/departments', icon: '🏛️' },
  ];

  if (isAdmin || isManager) {
    navItems.splice(1, 0, { name: 'Licenses', path: '/licenses', icon: '🔑' });
    navItems.splice(2, 0, { name: 'License\nAssignments', path: '/assignments', icon: '📝' });
  }

  if (isAdmin) {
    navItems.push({ name: 'Vendors', path: '/vendors', icon: '🏢' });
    navItems.push({ name: 'Roles', path: '/roles', icon: '🛡️' });
    navItems.push({ name: 'Users', path: '/users', icon: '👤' });
    navItems.push({ name: 'Audit Logs', path: '/auditlogs', icon: '⏱️' });
  }

  const totalItems = navItems.length;
  const anglePerItem = 360 / totalItems;

  const activeItemIndex = navItems.findIndex((item) =>
    item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
  );

  const sidebarRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);
  const dragStartAngle = useRef(0);
  const totalDragDistance = useRef(0);

  const prevPathname = useRef(location.pathname);

  // Auto-align wheel ONLY when page route actually changes
  useEffect(() => {
    if (prevPathname.current !== location.pathname) {
      prevPathname.current = location.pathname;
      if (activeItemIndex !== -1) {
        const targetAngle = -activeItemIndex * anglePerItem;
        setRotationAngle(targetAngle);
      }
    }
  }, [location.pathname, activeItemIndex, anglePerItem]);

  // Hold & drag / touch swipe rotation handlers
  const handlePointerDown = (e) => {
    if (isCollapsed) return;
    if (e.button !== undefined && e.button !== 0) return;

    // Ignore drag initialization when user clicks directly on hub button or stepper arrows
    if (e.target && e.target.closest && (e.target.closest('.radial-hub') || e.target.closest('.radial-rotary-btn'))) {
      return;
    }

    if (e.target && e.target.setPointerCapture && e.pointerId !== undefined) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) { }
    }

    setIsDragging(true);
    const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
    dragStartY.current = clientY;
    dragStartAngle.current = rotationAngle;
    totalDragDistance.current = 0;
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e) => {
      const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : dragStartY.current);
      const deltaY = clientY - dragStartY.current;
      totalDragDistance.current = Math.abs(deltaY);
      // Sensitivity scaled dynamically to anglePerItem for uniform swipe feel on all user logins
      const sensitivity = Math.max(0.35, (anglePerItem / 32.7) * 0.45);
      setRotationAngle(dragStartAngle.current + deltaY * sensitivity);
    };

    const handleUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);
    window.addEventListener('touchcancel', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchcancel', handleUp);
    };
  }, [isDragging, anglePerItem]);

  // Prevent link click trigger if user was dragging/swiping the wheel
  const handleNavLinkClick = (e) => {
    if (totalDragDistance.current > 8) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Non-passive wheel event listener to prevent main page body from scrolling
  useEffect(() => {
    const el = sidebarRef.current;
    if (!el || isCollapsed) return;

    const handleNonPassiveWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Dynamically scale scroll step to anglePerItem for uniform speed across all logins
      const step = Math.max(4, anglePerItem * 0.18);
      const direction = e.deltaY > 0 ? -step : step;
      setRotationAngle((prev) => prev + direction);
    };

    el.addEventListener('wheel', handleNonPassiveWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleNonPassiveWheel);
    };
  }, [isCollapsed, anglePerItem]);

  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const rotateNext = () => setRotationAngle((prev) => prev - anglePerItem);
  const rotatePrev = () => setRotationAngle((prev) => prev + anglePerItem);

  const radius = windowWidth <= 480 ? 122 : windowWidth <= 768 ? 138 : 165;
  if (isCollapsed) {
    return (
      <aside className="sidebar radial-sidebar collapsed">
        <div className="collapsed-mini-dock">
          {/* Central Hub Dial Button to Maximize */}
          <button
            type="button"
            className="radial-hub mini-hub"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (setIsCollapsed) {
                setIsCollapsed(false);
              }
            }}
            title="Maximize Radial Menu"
            aria-label="Maximize Radial Navigation Menu"
          >
            <div className="radial-hub-inner">
              <span className="radial-hub-icon">
                {activeItemIndex !== -1 ? navItems[activeItemIndex]?.icon : '🧭'}
              </span>
            </div>
            <div className="radial-hub-spinner-ring" />
          </button>

          <div className="collapsed-divider" />

          {/* Vertical Stack of All Field Logos */}
          <nav className="collapsed-fields-nav">
            {navItems.map((item) => {
              const isItemActive = item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => `collapsed-field-btn ${isActive ? 'active' : ''}`}
                  title={item.name}
                  onClick={handleNavLinkClick}
                >
                  <span className="collapsed-field-icon">{item.icon}</span>
                  {isItemActive && <span className="collapsed-field-active-ring" />}
                  <span className="collapsed-field-tooltip">{item.name.replace('\n', ' ')}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </aside>
    );
  }

  return (
    <aside
      ref={sidebarRef}
      className={`sidebar radial-sidebar ${isCollapsed ? 'collapsed' : ''} ${isDragging ? 'dragging' : ''}`}
      onPointerDown={handlePointerDown}
      aria-label="Radial Rotary Navigation Menu"
    >
      <div className="radial-menu-wrapper">
        {/* Decorative Background Arc Ring Track */}
        <div className="radial-background-ring">
          <svg className="radial-arc-svg" viewBox="0 0 360 600">
            <defs>
              <linearGradient id="arcGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#ea580c" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.8" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer dotted orbit */}
            <circle
              cx="0"
              cy="300"
              r="200"
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="2"
              strokeDasharray="5 7"
              opacity="0.35"
            />
            {/* Main glowing track */}
            <circle
              cx="0"
              cy="300"
              r="165"
              fill="none"
              stroke="url(#arcGlow)"
              strokeWidth="3.5"
              filter="url(#glow)"
              opacity="0.85"
            />
          </svg>
        </div>

        {/* Central Radial Hub with Rotary Steppers */}
        <div className="radial-hub-container">
          <button
            type="button"
            className="radial-rotary-btn prev"
            onClick={rotatePrev}
            title="Rotate Previous Option"
          >
            ▲
          </button>

          <button
            type="button"
            className="radial-hub"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (setIsCollapsed) {
                setIsCollapsed(!isCollapsed);
              }
            }}
            title={isCollapsed ? "Maximize Radial Menu" : "Collapse Radial Menu"}
            aria-label={isCollapsed ? "Maximize Radial Navigation Menu" : "Collapse Radial Navigation Menu"}
          >
            <div className="radial-hub-inner">
              <span className="radial-hub-icon">
                {activeItemIndex !== -1 ? navItems[activeItemIndex]?.icon : '🧭'}
              </span>
              <span className="radial-hub-title">
                {activeItemIndex !== -1 ? navItems[activeItemIndex]?.name?.replace('\n', ' ') : 'Menu'}
              </span>
            </div>
            <div
              className="radial-hub-spinner-ring"
              style={{ transform: `rotate(${rotationAngle}deg)` }}
            />
          </button>

          <button
            type="button"
            className="radial-rotary-btn next"
            onClick={rotateNext}
            title="Rotate Next Option"
          >
            ▼
          </button>
        </div>

        {/* 360-Degree Looping Radial Menu Items */}
        <nav className="radial-items-container">
          {navItems.map((item, index) => {
            const itemBaseAngle = index * anglePerItem;
            let rawAngle = (itemBaseAngle + rotationAngle) % 360;
            // Normalize angle to [-180, 180]
            let normAngle = ((rawAngle + 540) % 360) - 180;

            const rad = (normAngle * Math.PI) / 180;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            const absAngle = Math.abs(normAngle);
            // Hide items beyond +/- 76 degrees so they don't wrap around or overlap vertically
            const isVisible = absAngle <= 76;

            const scale = Math.max(0.7, 1.05 - absAngle / 150);
            // Smooth quadratic fade out towards the 76 degree boundary
            const rawOpacity = Math.max(0, 1 - Math.pow(absAngle / 76, 2.2));
            const opacity = isVisible ? Math.max(0, Math.min(1, rawOpacity)) : 0;
            const zIndex = Math.round(150 - absAngle);

            const isItemActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `nav-link radial-nav-link ${isActive ? 'active' : ''} ${activeHover === item.name ? 'hovered' : ''}`
                }
                style={{
                  transform: `translate(${x}px, ${y}px) scale(${scale})`,
                  opacity,
                  zIndex,
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                onMouseEnter={() => setActiveHover(item.name)}
                onMouseLeave={() => setActiveHover(null)}
                onClick={handleNavLinkClick}
                title={item.name.replace('\n', ' ')}
              >
                <div className="radial-icon-box">
                  <span className="radial-icon">{item.icon}</span>
                  {isItemActive && <span className="radial-active-dot" />}
                </div>
                <span className="nav-link-text radial-label">
                  {item.name.includes('\n')
                    ? item.name.split('\n').map((line, i) => (
                        <span key={i} style={{ display: 'block', lineHeight: '1.1' }}>{line}</span>
                      ))
                    : item.name}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;