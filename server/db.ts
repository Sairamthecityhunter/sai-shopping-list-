import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, shoppingLists, shoppingItems, listCollaborators, InsertShoppingList, InsertShoppingItem, InsertListCollaborator } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Shopping List Operations
 */

export async function createShoppingList(data: InsertShoppingList) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shoppingLists).values(data);
  return result[0].insertId as number;
}

export async function getUserShoppingLists(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const ownedLists = await db.select().from(shoppingLists).where(eq(shoppingLists.ownerId, userId));
  const collaboratedLists = await db.select({ list: shoppingLists }).from(listCollaborators).innerJoin(shoppingLists, eq(listCollaborators.listId, shoppingLists.id)).where(eq(listCollaborators.userId, userId));
  const combined = [...ownedLists, ...collaboratedLists.map((c) => c.list)];
  const seen = new Set<number>();
  return combined.filter((list) => {
    if (seen.has(list.id)) return false;
    seen.add(list.id);
    return true;
  });
}

export async function getShoppingList(listId: number) {
  const db = await getDb();
  if (!db) return null;
  const lists = await db.select().from(shoppingLists).where(eq(shoppingLists.id, listId));
  return lists[0] || null;
}

export async function getShoppingListByShareCode(shareCode: string) {
  const db = await getDb();
  if (!db) return null;
  const lists = await db.select().from(shoppingLists).where(eq(shoppingLists.shareCode, shareCode));
  return lists[0] || null;
}

export async function updateShoppingList(listId: number, data: Partial<InsertShoppingList>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(shoppingLists).set(data).where(eq(shoppingLists.id, listId));
}

export async function deleteShoppingList(listId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(shoppingItems).where(eq(shoppingItems.listId, listId));
  await db.delete(listCollaborators).where(eq(listCollaborators.listId, listId));
  await db.delete(shoppingLists).where(eq(shoppingLists.id, listId));
}

/**
 * Shopping Item Operations
 */

export async function getListItems(listId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shoppingItems).where(eq(shoppingItems.listId, listId));
}

export async function addShoppingItem(data: InsertShoppingItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shoppingItems).values(data);
  return result[0].insertId as number;
}

export async function updateShoppingItem(itemId: number, data: Partial<InsertShoppingItem>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(shoppingItems).set(data).where(eq(shoppingItems.id, itemId));
}

export async function deleteShoppingItem(itemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(shoppingItems).where(eq(shoppingItems.id, itemId));
}

/**
 * Collaborator Operations
 */

export async function addCollaborator(data: InsertListCollaborator) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(listCollaborators).values(data);
  return result[0].insertId as number;
}

export async function getListCollaborators(listId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listCollaborators).where(eq(listCollaborators.listId, listId));
}

export async function removeCollaborator(listId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(listCollaborators).where(and(eq(listCollaborators.listId, listId), eq(listCollaborators.userId, userId)));
}

export async function userHasAccessToList(listId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;
  const list = await getShoppingList(listId);
  if (!list) return false;
  if (list.ownerId === userId) return true;
  const collaborators = await db.select().from(listCollaborators).where(and(eq(listCollaborators.listId, listId), eq(listCollaborators.userId, userId)));
  return collaborators.length > 0;
}
