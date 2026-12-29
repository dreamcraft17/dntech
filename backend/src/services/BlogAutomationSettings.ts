import { z } from 'zod';
import prisma from '../config/database';
import { logActivity } from '../middleware/auth';

const toggleSchema = z.object({
  enabled: z.boolean(),
});

export type BlogAutomationSetting = {
  enabled: boolean;
  /** `admin` after someone uses the button on /admin/blog; `env` until then. */
  source: 'admin' | 'env';
};

function envEnabled() {
  return process.env.BLOG_AUTOMATION_ENABLED === 'true';
}

/**
 * Admin toggle wins once it has been set. Until then the worker keeps the
 * existing opt-in env flag, so deploying this change does not start or stop
 * generation by itself.
 */
export async function getBlogAutomationSetting(): Promise<BlogAutomationSetting> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
    select: { blogAutomationEnabled: true },
  });
  if (typeof settings?.blogAutomationEnabled === 'boolean') {
    return { enabled: settings.blogAutomationEnabled, source: 'admin' };
  }
  return { enabled: envEnabled(), source: 'env' };
}

export async function setBlogAutomationEnabled(body: unknown, userId: string, ip?: string) {
  const { enabled } = toggleSchema.parse(body);
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: { blogAutomationEnabled: enabled },
    create: { id: 1, blogAutomationEnabled: enabled },
  });
  await logActivity(userId, 'update', 'blog-automation', '1', { enabled }, ip);
  return getBlogAutomationSetting();
}
