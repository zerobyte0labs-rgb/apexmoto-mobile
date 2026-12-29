// Same rules as the website's Auth.jsx and the backend's routes/auth.js.
const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_RE.test((email || '').trim())) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegister({ name, email, password }) {
  const errors = {};
  if ((name || '').trim().length < 2) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test((email || '').trim())) errors.email = 'Enter a valid email address.';
  if ((password || '').length < 6) errors.password = 'Password needs at least 6 characters.';
  return errors;
}
