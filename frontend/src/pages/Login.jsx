import React, { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import anime from 'animejs';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, error } = useContext(AuthContext);
  const navigate = useNavigate();
  const formRef = useRef(null);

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
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Background Blobs for depth */}
      <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '500px', height: '500px', background: 'var(--accent-primary)', filter: 'blur(150px)', opacity: 0.15, borderRadius: '50%', zIndex: 0, animation: 'float 10s infinite alternate' }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: '600px', height: '600px', background: 'var(--navbar-bg)', filter: 'blur(150px)', opacity: 0.2, borderRadius: '50%', zIndex: 0, animation: 'float 12s infinite alternate-reverse' }}></div>

      <div ref={formRef} className="card login-card">
        
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="login-logo-badge">L</div>
          <h2 className="login-title">Welcome to Licentra</h2>
          <p className="login-subtitle">Enter your credentials to access the hub.</p>
        </div>

        {error && (
          <div className="login-error-alert">
            {error}
          </div>
        )}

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
              <span className="login-forgot-link">Forgot?</span>
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="login-form-input"
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="btn btn-primary login-btn">
            SIGN IN
          </button>
        </form>

      </div>
    </div>
  );
};

export default Login;
