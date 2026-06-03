import type { PrismaClient } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prismaClient.js';

export type TxClient = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function withTransaction<T>(
  fn: (tx: TxClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(
    async (tx: Prisma.TransactionClient) => {
      return fn(tx as unknown as TxClient);
    },
    { timeout: 10000 },
  );
}
