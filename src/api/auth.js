import { client } from './client';

// POST /api/auth/login -> { success, message, token, user: { _id, name, email } }
export async function login({ email, password }) {
  const { data } = await client.post('/auth/login', { email: email.trim(), password });
  return { token: data.token, user: { id: data.user._id, name: data.user.name, email: data.user.email } };
}

// POST /api/auth/register -> 201 { success, message, data: user } (no token)
// Like the website, we log in right after registering to get the JWT.
export async function register({ name, email, password }) {
  await client.post('/auth/register', { name: name.trim(), email: email.trim(), password });
  return login({ email, password });
}
