import { ApiError, client, setAuthToken, setUnauthorizedHandler, toApiError } from '../../src/api/client';

const httpError = (status, data) => ({ response: { status, data }, config: { headers: {} } });

describe('toApiError: every failure becomes a clear message', () => {
  it('network down', () => {
    const e = toApiError({ message: 'Network Error' });
    expect(e).toBeInstanceOf(ApiError);
    expect(e.kind).toBe('network');
    expect(e.message).toMatch(/Cannot reach the server/);
  });
  it('timeout', () => {
    expect(toApiError({ code: 'ECONNABORTED', message: 'timeout of 12000ms exceeded' }).kind).toBe('timeout');
  });
  it('401 uses the server message', () => {
    const e = toApiError(httpError(401, { success: false, message: 'Invalid email or password' }));
    expect(e).toMatchObject({ kind: 'unauthorized', status: 401, message: 'Invalid email or password' });
  });
  it('409 duplicate email', () => {
    expect(toApiError(httpError(409, { message: 'Email is already registered' }))).toMatchObject({ kind: 'conflict', message: 'Email is already registered' });
  });
  it('429 rate limit', () => {
    expect(toApiError(httpError(429, { message: 'Too many login attempts, please try again in 15 minutes' })).kind).toBe('rate_limited');
  });
  it('400 includes validation details', () => {
    const e = toApiError(httpError(400, { message: 'Validation failed', errors: ['Name is required', 'Price is required'] }));
    expect(e.kind).toBe('validation');
    expect(e.message).toBe('Validation failed Name is required Price is required');
  });
  it('404 and 500', () => {
    expect(toApiError(httpError(404, { message: 'Product not found' })).kind).toBe('not_found');
    const e = toApiError(httpError(500, { message: 'Internal server error' }));
    expect(e.kind).toBe('server');
    expect(e.message).toMatch(/server had a problem/);
  });
  it('non-JSON error bodies do not crash it', () => {
    expect(toApiError(httpError(502, '<html>Bad gateway</html>')).kind).toBe('server');
  });
});

describe('Axios client interceptors', () => {
  const run = (config) => client.interceptors.request.handlers[0].fulfilled(config);
  afterEach(() => { setAuthToken(null); setUnauthorizedHandler(null); });

  it('sends Authorization: Bearer <token> once logged in, and nothing before', () => {
    expect(run({ headers: {} }).headers.Authorization).toBeUndefined();
    setAuthToken('abc.def.ghi');
    expect(run({ headers: {} }).headers.Authorization).toBe('Bearer abc.def.ghi');
    setAuthToken(null);
    expect(run({ headers: {} }).headers.Authorization).toBeUndefined();
  });

  const reject = client.interceptors.response.handlers[0].rejected;
  it('a 401 on a request that carried the token signs the user out', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    await expect(reject({ response: { status: 401, data: { message: 'Invalid or expired token' } }, config: { headers: { Authorization: 'Bearer x' } } })).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(handler).toHaveBeenCalledTimes(1);
  });
  it('a 401 on login (no token) does NOT trigger sign-out', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    await expect(reject({ response: { status: 401, data: { message: 'Invalid email or password' } }, config: { headers: {} } })).rejects.toMatchObject({ message: 'Invalid email or password' });
    expect(handler).not.toHaveBeenCalled();
  });
});
