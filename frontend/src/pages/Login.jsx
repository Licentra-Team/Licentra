import React, { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import anime from 'animejs';
import keyLogo from '../assets/key-logo.png';

// Ultra-Photorealistic Natural Rain Water Droplets Canvas (No Artificial Lines)
const DropletsCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const mouse = { x: -1000, y: -1000 };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 1. Static Micro Dew Condensation Beads (Stuck on Glass)
    const microDewCount = Math.floor((width * height) / 4000);
    const microDew = [];
    for (let i = 0; i < microDewCount; i++) {
      microDew.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.8,
        opacity: 0.4 + Math.random() * 0.5,
      });
    }

    // 2. Medium Resting Water Drops (Stuck to Glass by Surface Tension)
    const mediumDropsCount = Math.floor(width / 22);
    const mediumDrops = [];
    for (let i = 0; i < mediumDropsCount; i++) {
      mediumDrops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 4 + Math.random() * 5.5,
        wobble: 0,
      });
    }

    // 3. Heavy Sliding Rain Droplets (Staggered Slip & Slide Physics)
    const heavyDropsCount = Math.floor(width / 32);
    const heavyDrops = [];
    for (let i = 0; i < heavyDropsCount; i++) {
      const baseR = 8 + Math.random() * 10;
      heavyDrops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseR,
        r: baseR,
        vy: 0.25 + Math.random() * 0.6,
        vx: (Math.random() - 0.5) * 0.04,
        stickTimer: Math.random() * 100,
        wobble: 0,
        trail: [],
      });
    }

    let time = 0;
    const render = () => {
      time += 0.025;
      ctx.clearRect(0, 0, width, height);

      // Layer 1: Render Micro Dew Condensation Beads Sticking to Glass
      microDew.forEach((mb) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(mb.x, mb.y, mb.r, 0, Math.PI * 2);

        const mbGrad = ctx.createRadialGradient(
          mb.x - mb.r * 0.25,
          mb.y - mb.r * 0.25,
          mb.r * 0.05,
          mb.x,
          mb.y,
          mb.r * 1.1
        );
        mbGrad.addColorStop(0, `rgba(255, 255, 255, ${mb.opacity * 0.95})`);
        mbGrad.addColorStop(0.45, `rgba(254, 215, 170, ${mb.opacity * 0.3})`);
        mbGrad.addColorStop(1, `rgba(11, 28, 60, ${mb.opacity * 0.38})`);

        ctx.fillStyle = mbGrad;
        ctx.fill();

        // White Specular Glint
        ctx.beginPath();
        ctx.arc(mb.x - mb.r * 0.25, mb.y - mb.r * 0.25, Math.max(0.4, mb.r * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fill();
        ctx.restore();
      });

      // Layer 2: Render Medium Resting Water Drops
      mediumDrops.forEach((d) => {
        // Mouse repulsion & surface wobble
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (1 - dist / 120) * 3;
          const angle = Math.atan2(dy, dx);
          d.x += Math.cos(angle) * force * 1.4;
          d.y += Math.sin(angle) * force * 1.4;
          d.wobble = Math.min(d.wobble + force * 0.2, 1.0);
        }

        d.wobble *= 0.92;
        const currentWobble = Math.sin(time * 4 + d.r) * d.wobble;

        ctx.save();
        ctx.translate(d.x, d.y);
        const rx = d.r * (1 + currentWobble * 0.22);
        const ry = d.r * 1.08 * (1 - currentWobble * 0.22);

        // Drop shadow
        ctx.shadowColor = 'rgba(11, 28, 60, 0.26)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 4;

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);

        const dGrad = ctx.createRadialGradient(
          -rx * 0.3,
          -ry * 0.3,
          rx * 0.05,
          0,
          0,
          rx * 1.2
        );
        dGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        dGrad.addColorStop(0.35, 'rgba(254, 215, 170, 0.38)'); // Licentra warm orange glass accent
        dGrad.addColorStop(0.8, 'rgba(249, 115, 22, 0.2)');
        dGrad.addColorStop(1, 'rgba(11, 28, 60, 0.35)');

        ctx.fillStyle = dGrad;
        ctx.fill();

        // Top-left Specular Crescent Glint
        ctx.beginPath();
        ctx.ellipse(-rx * 0.32, -ry * 0.32, rx * 0.3, ry * 0.18, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.fill();

        // Delicate Outer Glass Rim Stroke
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.lineWidth = 1.0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.stroke();

        ctx.restore();
      });

      // Layer 3: Render Heavy Sliding Rain Droplets with Fading Wet Trails
      heavyDrops.forEach((d) => {
        d.stickTimer += 1;
        // Staggered gravity slide: slip -> pause -> slip
        const isStuck = Math.sin(d.stickTimer * 0.04) < -0.35;
        const speed = isStuck ? 0.03 : d.vy;
        d.y += speed;
        d.x += d.vx;

        // Leave fading wet droplet marks behind
        if (!isStuck && Math.random() < 0.3) {
          d.trail.push({
            x: d.x + (Math.random() - 0.5) * 2,
            y: d.y - d.r * 0.8,
            r: 1.2 + Math.random() * (d.r * 0.28),
            life: 1.0,
          });
          if (d.trail.length > 10) d.trail.shift();
        }

        // Draw fading wet trail marks
        d.trail.forEach((tr) => {
          tr.life -= 0.006;
          if (tr.life > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(tr.x, tr.y, tr.r * tr.life, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${tr.life * 0.35})`;
            ctx.fill();
            ctx.restore();
          }
        });

        // Wrap around bottom
        if (d.y - d.baseR * 3 > height) {
          d.y = -d.baseR * 3;
          d.x = Math.random() * width;
          d.trail = [];
        }
        if (d.x < -40) d.x = width + 40;
        if (d.x > width + 40) d.x = -40;

        // Cursor elastic repulsion & wobble
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          const force = (1 - dist / 130) * 3.5;
          const angle = Math.atan2(dy, dx);
          d.x += Math.cos(angle) * force * 1.5;
          d.y += Math.sin(angle) * force * 1.5;
          d.wobble = Math.min(d.wobble + force * 0.22, 1.1);
        }

        d.wobble *= 0.92;
        const currentWobble = Math.sin(time * 4 + d.baseR) * d.wobble;

        ctx.save();
        ctx.translate(d.x, d.y);

        const rx = d.r * (1 + currentWobble * 0.22);
        const ry = d.r * 1.25 * (1 - currentWobble * 0.22);
        const maxR = Math.max(rx, ry);

        // Drop shadow
        ctx.shadowColor = 'rgba(11, 28, 60, 0.3)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 5;

        // Bulbous natural water teardrop path
        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.1, -ry * 0.4, rx * 1.1, ry * 0.7, 0, ry);
        ctx.bezierCurveTo(-rx * 1.1, ry * 0.7, -rx * 1.1, -ry * 0.4, 0, -ry);

        // Seamless 3D glass refraction fill
        const bodyGrad = ctx.createRadialGradient(
          -rx * 0.3,
          -ry * 0.3,
          maxR * 0.05,
          0,
          0,
          maxR * 1.15
        );
        bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        bodyGrad.addColorStop(0.32, 'rgba(254, 215, 170, 0.4)');
        bodyGrad.addColorStop(0.75, 'rgba(249, 115, 22, 0.22)');
        bodyGrad.addColorStop(0.95, 'rgba(11, 28, 60, 0.36)');
        bodyGrad.addColorStop(1, 'rgba(255, 255, 255, 0.58)');

        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // Caustic focus crescent inside bottom edge
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        ctx.ellipse(rx * 0.2, ry * 0.3, rx * 0.4, ry * 0.24, 0, 0, Math.PI * 2);
        const causticGrad = ctx.createRadialGradient(
          rx * 0.2,
          ry * 0.3,
          0,
          rx * 0.2,
          ry * 0.3,
          rx * 0.4
        );
        causticGrad.addColorStop(0, 'rgba(255, 237, 213, 0.7)');
        causticGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = causticGrad;
        ctx.fill();

        // Top-left Specular White Crescent
        ctx.beginPath();
        ctx.ellipse(-rx * 0.32, -ry * 0.32, rx * 0.3, ry * 0.18, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
        ctx.fill();

        // Pinpoint secondary specular glint
        ctx.beginPath();
        ctx.arc(-rx * 0.18, -ry * 0.48, Math.max(1, rx * 0.12), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fill();

        // Outer glass rim stroke
        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.1, -ry * 0.4, rx * 1.1, ry * 0.7, 0, ry);
        ctx.bezierCurveTo(-rx * 1.1, ry * 0.7, -rx * 1.1, -ry * 0.4, 0, -ry);
        ctx.lineWidth = 1.0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.stroke();

        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotView, setIsForgotView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Theme Toggle State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('licentra_theme') === 'dark' || document.body.classList.contains('dark-theme');
  });

  const { login, error } = useContext(AuthContext);
  const navigate = useNavigate();
  const formRef = useRef(null);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
      document.body.classList.add('dark-mode');
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('licentra_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      document.body.classList.remove('dark-mode');
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('licentra_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
    anime({
      targets: '.login-theme-toggle',
      rotate: '+=360',
      duration: 500,
      easing: 'easeInOutBack',
    });
  };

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
      {/* Interactive Water Droplets Canvas */}
      <DropletsCanvas isDarkMode={isDarkMode} />

      {/* Floating Glassmorphic Theme Toggle Button */}
      <button
        type="button"
        onClick={toggleTheme}
        className="login-theme-toggle"
        title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        style={{
          position: 'fixed',
          top: '1.5rem',
          right: '1.5rem',
          zIndex: 100,
          background: isDarkMode ? 'rgba(30, 41, 59, 0.65)' : 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid ' + (isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(249, 115, 22, 0.3)'),
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.4rem',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          color: isDarkMode ? '#f1f5f9' : '#0f172a',
        }}
      >
        {isDarkMode ? '☀️' : '🌙'}
      </button>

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

      <div ref={formRef} className="card login-card" style={{ zIndex: 10, position: 'relative' }}>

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