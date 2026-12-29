jest.mock('../../config/database', () => ({
  __esModule: true,
  default: {
    siteSettings: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    activityLog: { create: jest.fn() },
  },
}));

const prisma = require('../../config/database').default;
const { getBlogAutomationSetting, setBlogAutomationEnabled } = require('../../services/BlogAutomationSettings');

describe('BlogAutomationSettings', () => {
  const original = process.env.BLOG_AUTOMATION_ENABLED;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.BLOG_AUTOMATION_ENABLED = 'true';
  });

  afterEach(() => {
    if (original === undefined) delete process.env.BLOG_AUTOMATION_ENABLED;
    else process.env.BLOG_AUTOMATION_ENABLED = original;
  });

  it('falls back to the env flag until an admin has chosen', async () => {
    prisma.siteSettings.findUnique.mockResolvedValueOnce({ blogAutomationEnabled: null });

    await expect(getBlogAutomationSetting()).resolves.toEqual({ enabled: true, source: 'env' });
  });

  it('lets the admin toggle override the env flag', async () => {
    prisma.siteSettings.findUnique.mockResolvedValueOnce({ blogAutomationEnabled: false });

    await expect(getBlogAutomationSetting()).resolves.toEqual({ enabled: false, source: 'admin' });
  });

  it('stores the admin choice and logs it', async () => {
    prisma.siteSettings.upsert.mockResolvedValueOnce({});
    prisma.siteSettings.findUnique.mockResolvedValueOnce({ blogAutomationEnabled: false });
    prisma.activityLog.create.mockResolvedValueOnce({});

    await expect(setBlogAutomationEnabled({ enabled: false }, 'user_1', '127.0.0.1')).resolves.toEqual({
      enabled: false,
      source: 'admin',
    });
    expect(prisma.siteSettings.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1 },
        update: { blogAutomationEnabled: false },
      }),
    );
    expect(prisma.activityLog.create).toHaveBeenCalledTimes(1);
  });
});

export {};
