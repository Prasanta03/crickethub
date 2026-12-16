import { prisma } from '../config/prisma.js';
import type { PublicMatch } from '../types/index.js';

export async function getPublicMatches(): Promise<PublicMatch[]> {
  const rows = await prisma.publicMatch.findMany({ orderBy: { sortOrder: 'asc' } });
  return rows.map((r) => JSON.parse(r.payloadJson) as PublicMatch);
}

export async function seedPublicMatchesIfEmpty(matches: PublicMatch[]): Promise<PublicMatch[]> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      const existing = await tx.publicMatch.findUnique({ where: { id: m.id } });
      if (!existing) {
        await tx.publicMatch.create({
          data: {
            id: m.id,
            tournamentId: m.tournamentId,
            status: m.status,
            shortTitle: m.shortTitle,
            payloadJson: JSON.stringify(m),
            sortOrder: i,
          },
        });
      }
    }
  });
  return getPublicMatches();
}

export async function updatePublicMatches(matches: PublicMatch[]): Promise<PublicMatch[]> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      await tx.publicMatch.upsert({
        where: { id: m.id },
        create: {
          id: m.id,
          tournamentId: m.tournamentId,
          status: m.status,
          shortTitle: m.shortTitle,
          payloadJson: JSON.stringify(m),
          sortOrder: i,
        },
        update: {
          tournamentId: m.tournamentId,
          status: m.status,
          shortTitle: m.shortTitle,
          payloadJson: JSON.stringify(m),
          sortOrder: i,
        },
      });
    }
  });
  return getPublicMatches();
}
