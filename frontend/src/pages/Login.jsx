import React, { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import anime from 'animejs';
import keyLogo from '../assets/key-logo.png';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotView, setIsForgotView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const { login, error } = useContext(AuthContext);
  const navigate = useNavigate();
  const formRef = useRef(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  const handleMouseMove = (e) => {
    if (!isHovered) setIsHovered(true);
    const { clientX, clientY } = e;
    const moveX = (clientX / window.innerWidth - 0.5) * 70;
    const moveY = (clientY / window.innerHeight - 0.5) * 70;
    setMousePos({ x: moveX, y: moveY });
  };

  useEffect(() => {
    anime({
      targets: formRef.current,
      translateY: [40, 0],
      opacity: [0, 1],
      easing: 'easeOutQuart',
      duration: 1200,
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Button click animation
    anime({
      targets: '.login-btn',
      scale: [1, 0.95, 1],
      duration: 300,
      easing: 'easeInOutQuad'
    });

    const success = await login(username, password);
    if (success) {
      anime({
        targets: formRef.current,
        translateY: [0, -30],
        opacity: [1, 0],
        easing: 'easeInExpo',
        duration: 500,
        complete: () => navigate('/')
      });
    } else {
      anime({
        targets: formRef.current,
        translateX: [
          { value: -10, duration: 50 },
          { value: 10, duration: 50 },
          { value: -10, duration: 50 },
          { value: 10, duration: 50 },
          { value: 0, duration: 50 }
        ],
        easing: 'easeInOutQuad'
      });
    }
  };

  return (
    <div
      className="login-bg-wrapper"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      {/* Outer elements float freely; inner elements interact when mouse hovers */}
      <div className="login-blob-wrapper login-blob-1">
        <div
          className="login-blob-inner"
          style={{
            transform: isHovered
              ? `translate3d(${mousePos.x * 1.1}px, ${mousePos.y * 1.1}px, 0) scale(1.12)`
              : 'translate3d(0, 0, 0) scale(1)'
          }}
        ></div>
      </div>

      <div className="login-blob-wrapper login-blob-2">
        <div
          className="login-blob-inner"
          style={{
            transform: isHovered
              ? `translate3d(${-mousePos.x * 0.85}px, ${-mousePos.y * 0.85}px, 0) scale(1.15)`
              : 'translate3d(0, 0, 0) scale(1)'
          }}
        ></div>
      </div>

      <div className="login-blob-wrapper login-blob-3">
        <div
          className="login-blob-inner"
          style={{
            transform: isHovered
              ? `translate3d(${mousePos.x * 1.4}px, ${mousePos.y * 1.4}px, 0) scale(1.08)`
              : 'translate3d(0, 0, 0) scale(1)'
          }}
        ></div>
      </div>

      <div className="login-blob-wrapper login-blob-4">
        <div
          className="login-blob-inner"
          style={{
            transform: isHovered
              ? `translate3d(${-mousePos.x * 1.25}px, ${-mousePos.y * 1.25}px, 0) scale(1.1)`
              : 'translate3d(0, 0, 0) scale(1)'
          }}
        ></div>
      </div>

      <div ref={formRef} className="card login-card">
        
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="login-logo-badge">L</div>
          <h2 className="login-title">Welcome to Licentra</h2>
          <p className="login-subtitle">
            {isForgotView ? 'Follow instructions below to recover your account.' : 'Enter your credentials to access the hub.'}
          </p>
        </div>

        {error && !isForgotView && (
          <div className="login-error-alert">
            {error}
          </div>
        )}

        {isForgotView ? (
          <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease-out' }}>
            <img
              src={keyLogo}
              alt="Key Logo"
              style={{
                width: '64px',
                height: '64px',
                objectFit: 'contain',
                margin: '0 auto 1.25rem auto',
                display: 'block',
                borderRadius: '16px'
              }}
            />

            <div style={{
              background: 'var(--warning-bg)',
              color: 'var(--warning-text)',
              padding: '1.25rem 1rem',
              borderRadius: '16px',
              marginBottom: '2rem',
              fontSize: '1.05rem',
              fontWeight: '600',
              border: '1px solid rgba(217, 119, 6, 0.25)',
              lineHeight: '1.5'
            }}>
              💬 Contact the Admin
            </div>

            <button
              type="button"
              onClick={() => setIsForgotView(false)}
              className="btn btn-secondary"
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '0.95rem'
              }}
            >
              ← Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-form-group">
              <label className="login-form-label">USERNAME</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="login-form-input"
                placeholder="admin"
              />
            </div>
            
            <div className="login-form-group">
              <div className="login-form-label-row">
                <label className="login-form-label" style={{ marginBottom: 0 }}>PASSWORD</label>
                <button
                  type="button"
                  onClick={() => setIsForgotView(true)}
                  className="login-forgot-btn"
                  title="Click for password assistance"
                >
                  Forgot?
                </button>
              </div>
              <div style={{ position: 'relative', width: '100%' }}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="login-form-input"
                  placeholder="••••••••"
                  style={{ paddingRight: '2.75rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                    color: 'var(--text-secondary)',
                    padding: '0.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '6px',
                    transition: 'opacity 0.2s'
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary login-btn">
              SIGN IN
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default Login;
