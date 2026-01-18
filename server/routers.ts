import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  shoppingLists: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserShoppingLists(ctx.user.id)
    ),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const list = await db.getShoppingList(input.id);
        if (!list) throw new Error("List not found");
        const hasAccess = await db.userHasAccessToList(input.id, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        return list;
      }),
    getByShareCode: publicProcedure
      .input(z.object({ shareCode: z.string() }))
      .query(({ input }) => db.getShoppingListByShareCode(input.shareCode)),
    create: protectedProcedure
      .input(z.object({ name: z.string().min(1).max(255) }))
      .mutation(async ({ ctx, input }) => {
        const listId = await db.createShoppingList({
          ownerId: ctx.user.id,
          name: input.name,
          isShared: 0,
        });
        await db.addCollaborator({
          listId,
          userId: ctx.user.id,
          role: "owner",
        });
        return { id: listId };
      }),
    update: protectedProcedure
      .input(z.object({ id: z.number(), name: z.string().min(1).max(255).optional() }))
      .mutation(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.id, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        await db.updateShoppingList(input.id, { name: input.name });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const list = await db.getShoppingList(input.id);
        if (!list || list.ownerId !== ctx.user.id) throw new Error("Only owner can delete");
        await db.deleteShoppingList(input.id);
      }),
    share: protectedProcedure
      .input(z.object({ id: z.number(), shareCode: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const list = await db.getShoppingList(input.id);
        if (!list || list.ownerId !== ctx.user.id) throw new Error("Only owner can share");
        await db.updateShoppingList(input.id, { shareCode: input.shareCode, isShared: 1 });
      }),
    unshare: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const list = await db.getShoppingList(input.id);
        if (!list || list.ownerId !== ctx.user.id) throw new Error("Only owner can unshare");
        await db.updateShoppingList(input.id, { shareCode: undefined, isShared: 0 });
      }),
    joinByShareCode: protectedProcedure
      .input(z.object({ shareCode: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const list = await db.getShoppingListByShareCode(input.shareCode);
        if (!list) throw new Error("List not found");
        const hasAccess = await db.userHasAccessToList(list.id, ctx.user.id);
        if (!hasAccess) {
          await db.addCollaborator({
            listId: list.id,
            userId: ctx.user.id,
            role: "editor",
          });
        }
        return list;
      }),
  }),

  shoppingItems: router({
    list: protectedProcedure
      .input(z.object({ listId: z.number() }))
      .query(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.listId, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        return db.getListItems(input.listId);
      }),
    add: protectedProcedure
      .input(z.object({
        listId: z.number(),
        name: z.string().min(1),
        category: z.string().default("Other"),
        quantity: z.number().optional(),
        unit: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.listId, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        const itemId = await db.addShoppingItem({
          listId: input.listId,
          name: input.name,
          category: input.category,
          quantity: input.quantity,
          unit: input.unit,
        });
        return { id: itemId };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        listId: z.number(),
        name: z.string().optional(),
        category: z.string().optional(),
        completed: z.number().optional(),
        quantity: z.number().optional(),
        unit: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.listId, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        await db.updateShoppingItem(input.id, {
          name: input.name,
          category: input.category,
          completed: input.completed,
          quantity: input.quantity,
          unit: input.unit,
        });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number(), listId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.listId, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        await db.deleteShoppingItem(input.id);
      }),
  }),

  collaborators: router({
    list: protectedProcedure
      .input(z.object({ listId: z.number() }))
      .query(async ({ ctx, input }) => {
        const hasAccess = await db.userHasAccessToList(input.listId, ctx.user.id);
        if (!hasAccess) throw new Error("Access denied");
        return db.getListCollaborators(input.listId);
      }),
    remove: protectedProcedure
      .input(z.object({ listId: z.number(), userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const list = await db.getShoppingList(input.listId);
        if (!list || list.ownerId !== ctx.user.id) throw new Error("Only owner can remove collaborators");
        await db.removeCollaborator(input.listId, input.userId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
