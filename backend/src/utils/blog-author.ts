import prisma from '../config/database';

export const TEAM_AUTHOR_FALLBACK = 'Tim DN Tech';

export function publicBlogAuthorName(post: {
  authorName?: string | null;
  author?: { name?: string | null } | null;
}): string {
  const stored = post.authorName?.trim();
  if (stored) return stored;
  const accountName = post.author?.name?.trim();
  return accountName || TEAM_AUTHOR_FALLBACK;
}

export async function activeTeamAuthorNames(): Promise<string[]> {
  const members = await prisma.teamMember.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    select: { name: true },
  });
  return members.map((member) => member.name.trim()).filter(Boolean);
}

/** Next public byline for a new post: team members in display order, else Tim DN Tech. */
export async function nextTeamAuthorName(): Promise<string> {
  const names = await activeTeamAuthorNames();
  if (names.length === 0) return TEAM_AUTHOR_FALLBACK;
  const count = await prisma.blogPost.count({ where: { deletedAt: null } });
  return names[count % names.length];
}
