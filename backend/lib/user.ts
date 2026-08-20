import { prisma } from "./prisma";
import { DEFAULT_CATEGORY_DEFINITIONS } from "./default-categories";

export async function ensureUserBasics(userId: string) {
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  await prisma.category.createMany({
    data: DEFAULT_CATEGORY_DEFINITIONS.map((category) => ({
      userId,
      name: category.name,
      slug: category.slug,
      type: category.type,
      color: category.color,
      icon: category.icon,
      isDefault: true,
    })),
    skipDuplicates: true,
  });

  return settings;
}
