import { UserRole } from '@prisma/client';
import {
  canWrite,
  comparePassword,
  generateRefreshToken,
  generateToken,
  getAuthCookieOptions,
  hasPermission,
  sessionExpiresIn,
  hashPassword,
  validatePassword,
  verifyRefreshToken,
  verifyToken,
} from '../../utils/auth';

describe('auth utils', () => {
  it('hashes and compares passwords', async () => {
    const raw = 'Secur3#Pass';
    const hash = await hashPassword(raw);
    expect(hash).not.toBe(raw);
    await expect(comparePassword(raw, hash)).resolves.toBe(true);
    await expect(comparePassword('wrong', hash)).resolves.toBe(false);
  });

  it('generates/verifies access and refresh tokens', () => {
    const access = generateToken({
      sub: 'u_1',
      email: 'admin@dntech.id',
      role: UserRole.SuperAdmin,
    });
    const decoded = verifyToken(access);
    expect(decoded.sub).toBe('u_1');
    expect(decoded.email).toBe('admin@dntech.id');

    const refresh = generateRefreshToken('u_1');
    const refreshDecoded = verifyRefreshToken(refresh);
    expect(refreshDecoded.sub).toBe('u_1');
    expect(refreshDecoded.type).toBe('refresh');
  });

  it('extends the cookie and token window when remember me is on', () => {
    expect(sessionExpiresIn(false)).toBe('15m');
    expect(sessionExpiresIn(true)).toBe('7d');
    expect(getAuthCookieOptions(false).maxAge).toBe(15 * 60 * 1000);
    expect(getAuthCookieOptions(true).maxAge).toBe(7 * 24 * 60 * 60 * 1000);

    const token = generateToken({
      sub: 'u_1',
      email: 'admin@dntech.id',
      role: UserRole.SuperAdmin,
    }, sessionExpiresIn(true));
    const decoded = verifyToken(token) as { exp?: number; iat?: number };
    expect((decoded.exp ?? 0) - (decoded.iat ?? 0)).toBe(7 * 24 * 60 * 60);
  });

  it('validates strong password format', () => {
    expect(validatePassword('Abcdef1#')).toBe(true);
    expect(validatePassword('weakpass')).toBe(false);
    expect(validatePassword('NoSpecial123')).toBe(false);
  });

  it('checks role permissions', () => {
    expect(hasPermission(UserRole.SuperAdmin, 'settings')).toBe(true);
    expect(hasPermission(UserRole.Viewer, 'services:view')).toBe(true);
    expect(hasPermission(UserRole.Viewer, 'services')).toBe(false);
    expect(canWrite(UserRole.Editor, 'blog')).toBe(true);
    expect(canWrite(UserRole.Viewer, 'blog')).toBe(false);
  });

  describe('canWrite per resource', () => {
    it.each(['services', 'portfolio', 'blog', 'team', 'testimonials', 'media', 'faqs', 'careers'])(
      'lets an Editor write content resource %s',
      (resource) => {
        expect(canWrite(UserRole.Editor, resource)).toBe(true);
      },
    );

    it.each(['leads', 'products', 'users', 'settings', 'unknown-resource'])(
      'blocks an Editor from writing %s',
      (resource) => {
        expect(canWrite(UserRole.Editor, resource)).toBe(false);
      },
    );

    it.each([UserRole.SuperAdmin, UserRole.ContentManager])('keeps %s able to write anything', (role) => {
      expect(canWrite(role, 'leads')).toBe(true);
      expect(canWrite(role, 'products')).toBe(true);
    });

    it('never lets a Viewer write', () => {
      expect(canWrite(UserRole.Viewer, 'blog')).toBe(false);
      expect(canWrite(UserRole.Viewer, 'leads')).toBe(false);
    });
  });
});
