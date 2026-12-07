
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import { connectSocket } from '../socket';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    localStorage.getItem('rememberedEmail') || ''
  );

  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem('rememberedEmail'))
  );

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setMessage('Please enter your email and password.');
      setMessageType('error');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setMessage('Please enter a valid email address.');
      setMessageType('error');
      return;
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      setMessageType('error');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      // Send login details to backend
      const response = await API.post('/auth/login', {
        email: cleanEmail,
        password
      });

      const { token, user } = response.data;

      // Store authentication token
      localStorage.setItem('token', token);

      // Store login information
      localStorage.setItem('isLoggedIn', 'true');
      connectSocket(response.data.token);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name);

      // Remember email if selected
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', cleanEmail);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      setMessage('Login successful! Redirecting to Dashboard...');
      setMessageType('success');

      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 1000);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Login failed. Please check your backend connection.'
      );

      setMessageType('error');

    } finally {
      setLoading(false);
    }
  }

  function handleForgotPassword() {
    alert('Password recovery feature will be available soon!');
  }

  return (
    <div className="min-h-screen flex items-center justify-center
                    p-5 bg-gradient-to-br from-green-100
                    via-emerald-50 to-teal-100">

      <div className="bg-white shadow-2xl rounded-3xl
                      w-full max-w-md p-8 sm:p-10
                      border border-green-100">

        {/* LOGO */}

        <div className="text-center mb-8">

          <div className="text-5xl mb-3">
            ♻️
          </div>

          <h1 className="text-4xl font-extrabold text-green-800">
            Life<span className="text-emerald-500">Loop</span>
          </h1>

          <p className="text-gray-500 mt-2">
            Smart Living, Less Waste
          </p>

        </div>

        {/* HEADING */}

        <div className="mb-7 text-center">

          <h2 className="text-3xl font-bold text-gray-800">
            Welcome Back!
          </h2>

          <p className="text-gray-500 mt-2">
            Login to continue your sustainable journey.
          </p>

        </div>

        {/* LOGIN FORM */}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* EMAIL */}

          <div>

            <label className="block text-gray-700 font-semibold mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              className="w-full border border-gray-300
                         rounded-xl p-3 outline-none
                         focus:ring-2 focus:ring-emerald-500
                         focus:border-emerald-500 transition"
            />

          </div>

          {/* PASSWORD */}

          <div>

            <label className="block text-gray-700 font-semibold mb-2">
              Password
            </label>

            <div className="relative">

              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                minLength={8}
                required
                className="w-full border border-gray-300
                           rounded-xl p-3 pr-20 outline-none
                           focus:ring-2 focus:ring-emerald-500
                           focus:border-emerald-500 transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3
                           text-emerald-700 font-semibold
                           text-sm hover:text-green-900"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>

            </div>

          </div>

          {/* REMEMBER ME */}

          <div className="flex justify-between items-center text-sm">

            <label className="flex items-center gap-2 text-gray-600">

              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="accent-green-600 w-4 h-4"
              />

              Remember Me

            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-emerald-700 font-semibold hover:underline"
            >
              Forgot Password?
            </button>

          </div>

          {/* MESSAGE */}

          {message && (

            <p
              role="status"
              aria-live="polite"
              className={`text-sm text-center ${
                messageType === 'success'
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {message}
            </p>

          )}

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r
                       from-green-600 to-emerald-500
                       hover:from-green-700 hover:to-emerald-600
                       text-white font-bold p-3 rounded-xl
                       shadow-lg transition duration-300
                       hover:-translate-y-1
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login →'}
          </button>

        </form>

        {/* SIGNUP LINK */}

        <p className="text-center text-gray-600 mt-5 text-sm">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="text-emerald-700 font-bold hover:underline"
          >
            Create Account
          </Link>
        </p>

        {/* BACK TO HOME */}

        <p className="text-center text-gray-600 mt-5 text-sm">
          <Link
            to="/"
            className="text-emerald-700 font-bold hover:underline"
          >
            ← Back to Home
          </Link>
        </p>

        {/* FOOTER */}

        <p className="text-center text-xs text-gray-400 mt-6">
          Together for a greener tomorrow 🌱
        </p>

      </div>

    </div>
  );
}

export default Login;
