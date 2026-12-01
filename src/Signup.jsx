
import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from './api';
import './style.css';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [terms, setTerms] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === 'phone'
        ? value.replace(/\D/g, '').slice(0, 10)
        : value
    }));
  }

  function getPasswordStrength(password) {
    if (!password) {
      return {
        text: 'Use at least 8 characters.',
        color: '#6B7280'
      };
    }

    if (password.length < 8) {
      return {
        text: 'Weak - add more characters.',
        color: '#DC2626'
      };
    }

    if (
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    ) {
      return {
        text: 'Strong password ✓',
        color: '#16A34A'
      };
    }

    return {
      text: 'Medium - add uppercase, lowercase, number and symbol.',
      color: '#D97706'
    };
  }

  const strength = getPasswordStrength(formData.password);

  function showMessage(text, type) {
    setMessage(text);
    setMessageType(type);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!/^[A-Za-z ]{3,60}$/.test(name)) {
      showMessage('Please enter a valid full name.', 'error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      showMessage('Please enter a valid 10-digit phone number.', 'error');
      return;
    }

    if (password.length < 8 || password.length > 64) {
      showMessage('Password must contain 8 to 64 characters.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showMessage('Passwords do not match.', 'error');
      return;
    }

    if (!terms) {
      showMessage('Please accept the Terms and Conditions.', 'error');
      return;
    }

    try {
      setLoading(true);
      showMessage('', '');

      const response = await API.post('/auth/signup', {
        name,
        email,
        phone,
        password
      });

      showMessage(
        response.data.message || 'Account created successfully!',
        'success'
      );

      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
      });

      setTerms(false);

    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        'Signup failed. Please check your backend connection.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="signup-wrapper">

      <section className="signup-brand">
        <div className="brand-content">

          <h1 className="brand-logo">
            Life<span>Loop</span>
          </h1>

          <p className="brand-tag">SMART LIVING, LESS WASTE</p>

          <h2>
            Small Steps.
            <br />
            <span>Greener Future.</span>
          </h2>

          <p className="brand-description">
            Join our community and make a difference.
            Track expiry dates, share useful resources
            and help build a sustainable future.
          </p>

          <div className="brand-illustration">🌱</div>

          <p className="brand-footer">TRACK. SHARE. SUSTAIN.</p>

        </div>
      </section>

      <section className="signup-form-section">
        <div className="signup-card">

          <div className="signup-heading">
            <span className="signup-icon">🌿</span>
            <h2>Create Your Account</h2>
            <p>Start your sustainable journey today!</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="signup-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="name"
                placeholder="Enter your full name"
                minLength="3"
                maxLength="60"
                pattern="[A-Za-z ]{3,60}"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="signup-field">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="signup-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="Enter your 10-digit number"
                maxLength="10"
                inputMode="numeric"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="signup-field">
              <label htmlFor="password">Password</label>

              <div className="password-box">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  minLength="8"
                  maxLength="64"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <div
                className="password-strength"
                aria-live="polite"
                style={{ color: strength.color }}
              >
                {strength.text}
              </div>
            </div>

            <div className="signup-field">
              <label htmlFor="confirmPassword">Confirm Password</label>

              <div className="password-box">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  minLength="8"
                  maxLength="64"
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="terms-row">
              <input
                type="checkbox"
                id="terms"
                checked={terms}
                onChange={(event) => setTerms(event.target.checked)}
                required
              />

              <label htmlFor="terms">
                I agree to the Terms and Conditions
              </label>
            </div>

            <p
              className="text-center text-sm my-3"
              role="status"
              aria-live="polite"
              style={{
                color: messageType === 'success'
                  ? '#16A34A'
                  : '#DC2626'
              }}
            >
              {message}
            </p>

            <button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account →'}
            </button>

          </form>

          <p className="signup-login">
            Already have an account?{' '}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </section>

    </div>
  );
}

export default Signup;
