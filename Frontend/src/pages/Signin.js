import React, { useState } from "react";
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import Google from '../assets/icons/google.png';
import Facebook from '../assets/icons/facebook.png';
import Header from '../components/common/Header';
import "./Signin.css";

const Login = () => {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotMethod, setForgotMethod] = useState('email'); // 'email' | 'phone'
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    setForgotLoading(true);

    try {
      if (forgotMethod === 'email') {
        if (!forgotEmail) {
          toast.error('Please enter your email address');
          return;
        }
        const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: forgotEmail.trim() })
        });
        const data = await res.json();
        if (res.ok) {
          toast.success('✅ A new temporary password has been sent to your email address.');
          setShowForgotPassword(false);
          setForgotEmail('');
          setForgotPhone('');
        } else {
          toast.error(data.message || 'Failed to send password reset email. Please try again.');
        }
      } else {
        // Phone flow
        if (!forgotPhone) {
          toast.error('Please enter your phone number');
          return;
        }
        const phoneRegex = /^[9][6-8]\d{8}$/;
        if (!phoneRegex.test(forgotPhone)) {
          toast.error('Please enter a valid Nepali phone number');
          return;
        }
        // Best-guess endpoint for SMS-based reset; backend must support this
        const res = await fetch(`${API_URL}/api/auth/forgot-password-sms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: forgotPhone.trim() })
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(data.message || '✅ A new temporary password has been sent to your phone via SMS.');
          setShowForgotPassword(false);
          setForgotEmail('');
          setForgotPhone('');
        } else {
          toast.error(data.message || 'Failed to send SMS. Please try again.');
        }
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      toast.error('Network error. Please check your connection and try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
  
  // Basic validation
  const newErrors = {};
  if (!email) newErrors.email = "Email is required";
  if (!password) newErrors.password = "Password is required";
  
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return;
  }

  setLoading(true);
  
  try {
    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    console.log("🔍 Sending login request to:", `${API_URL}/api/auth/customer/login`);
    console.log("📧 Email being sent:", email);
    
    const res = await fetch(`${API_URL}/api/auth/customer/login`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ 
        email: email.trim(), 
        password: password 
      })
    });

    console.log("✅ Response status:", res.status);
    
    const data = await res.json();
    console.log("📨 Response data:", data);

    if (res.ok) {
      if (data.token) {
        localStorage.setItem('token', data.token);
        if (data.user) {
          localStorage.setItem('userData', JSON.stringify(data.user));
        } else if (data.customer) {
          localStorage.setItem('userData', JSON.stringify(data.customer));
        }
        toast.success('Login successful!');
        navigate('/home'); // Changed from '/home' to '/goods'
      } else {
        toast.warning('Login successful but no token received');
      }
    } else {
      toast.error(data.message || data.error || 'Login failed. Please try again.');
    }
  } catch (err) {
    console.error('❌ Login error details:', err);
    console.error('❌ Error name:', err.name);
    console.error('❌ Error message:', err.message);
    
    // More specific error messages
    if (err.name === 'TypeError') {
      toast.error('Cannot connect to server. Please check if the backend is running on http://localhost:5000');
    } else {
      toast.error('Network error. Please check your connection and try again.');
    }
  } finally {
    setLoading(false);
  }
};



  const handleFarmerButtonClick = () => {
    navigate('/farmersignin');
  };

  return (
    <div>
      <Header />
    
      <div className="login-container">
        {/* Left side - normal login */}
        <div className="login-box">
          <h2 className="welcome-text">Welcome back 👋</h2>
          <p className="subtitle">
            Login to continue supporting your local farmers
          </p>

          <form onSubmit={handleSubmit} className="login-form">
            {/* Email input */}
            <div className="input-group">
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({...errors, email: ''});
                }}
                className={errors.email ? 'error' : ''}
                required
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            {/* Password input */}
            <div className="input-group password-group">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({...errors, password: ''});
                }}
                className={errors.password ? 'error' : ''}
                required
              />
              <span
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁"}
              </span> 
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="forgot">
              <a href="#" onClick={(e) => {
                e.preventDefault();
                setShowForgotPassword(true);
              }}>Forgot password?</a>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'} {/* ✅ Added loading state */}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-login">
            <button type="button" className="google-btn">
              <img src={Google} alt="Google" width="30" height="30" />
              Continue with Google
            </button>
            <button type="button" className="facebook-btn">
              <img src={Facebook} alt="Facebook" width="30" height="30" />
              Continue with Facebook
            </button>
          </div>

          <p className="signup-text">
            New to GreenCart? <Link to="/costumersignup" className="signup-link">Sign up</Link>
          </p>    
        </div>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="forgot-password-modal">
            <div className="modal-overlay" onClick={() => setShowForgotPassword(false)}></div>
            <div className="modal-content">
              <div className="modal-header">
                <h3>🔑 Reset Your Password</h3>
                <button 
                  className="close-btn"
                  onClick={() => setShowForgotPassword(false)}
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <p>Choose how you want to receive your temporary password.</p>

                <div className="method-selector">
                  <label className={`method-option ${forgotMethod === 'email' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="forgotMethod"
                      value="email"
                      checked={forgotMethod === 'email'}
                      onChange={() => setForgotMethod('email')}
                    />
                    Email
                  </label>
                  <label className={`method-option ${forgotMethod === 'phone' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="forgotMethod"
                      value="phone"
                      checked={forgotMethod === 'phone'}
                      onChange={() => setForgotMethod('phone')}
                    />
                    Phone (SMS)
                  </label>
                </div>

                <form onSubmit={handleForgotPassword}>
                  {forgotMethod === 'email' ? (
                    <div className="input-group">
                      <input
                        type="email"
                        placeholder="Enter your email address"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                      />
                    </div>
                  ) : (
                    <div className="input-group">
                      <input
                        type="tel"
                        placeholder="Enter your phone (98XXXXXXXX)"
                        value={forgotPhone}
                        onChange={(e) => setForgotPhone(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="modal-buttons">
                    <button 
                      type="button" 
                      className="cancel-btn"
                      onClick={() => setShowForgotPassword(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="reset-btn"
                      disabled={forgotLoading}
                    >
                      {forgotLoading ? 'Sending...' : 'Send New Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Right side - farmer login */}
        <div className="loginfarmer-box">
          <h2>Continue as Farmer</h2>
          <button onClick={handleFarmerButtonClick} className="farmer-btn">
            Login/Signup
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;