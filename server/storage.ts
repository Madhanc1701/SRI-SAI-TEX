import { db } from "./db";
import {
  users, bills, billItems, purchases, purchaseItems,
  type User, type InsertUser,
  type CreateBillRequest, type Bill,
  type CreatePurchaseRequest, type Purchase,
  type BillWithItems, type PurchaseWithItems
} from "@shared/schema";
import { eq, desc, and, gte, lte, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Bills
  getBills(filters?: { billNo?: string, companyName?: string, from?: string, to?: string }): Promise<Bill[]>;
  getBill(id: number): Promise<BillWithItems | undefined>;
  createBill(billData: CreateBillRequest): Promise<Bill>;

  // Sales (derived from bills)
  getSales(filters?: { 
    billNo?: string, 
    companyName?: string, 
    from?: string, 
    to?: string,
    colour?: string,
    illai?: string,
    lengthMin?: number,
    lengthMax?: number
  }): Promise<BillWithItems[]>;

  // Purchases
  getPurchases(filters?: { from?: string, to?: string, colour?: string }): Promise<Purchase[]>;
  getPurchase(id: number): Promise<PurchaseWithItems | undefined>;
  createPurchase(purchaseData: CreatePurchaseRequest): Promise<Purchase>;

  // Meta
  getFrequentColours(limit: number): Promise<string[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getBills(filters?: { billNo?: string, companyName?: string, from?: string, to?: string }): Promise<Bill[]> {
    let conditions = [];
    if (filters?.billNo) conditions.push(eq(bills.billNo, filters.billNo));
    if (filters?.companyName) conditions.push(sql`${bills.companyName} ILIKE ${`%${filters.companyName}%`}`);
    if (filters?.from) conditions.push(gte(bills.billDate, filters.from));
    if (filters?.to) conditions.push(lte(bills.billDate, filters.to));

    return await db.select()
      .from(bills)
      .where(and(...conditions))
      .orderBy(desc(bills.billDate), desc(bills.createdAt));
  }

  async getBill(id: number): Promise<BillWithItems | undefined> {
    const [bill] = await db.select().from(bills).where(eq(bills.id, id));
    if (!bill) return undefined;

    const items = await db.select().from(billItems).where(eq(billItems.billId, id));
    return { ...bill, items };
  }

  async createBill(billData: CreateBillRequest): Promise<Bill> {
    return await db.transaction(async (tx) => {
      const [newBill] = await tx.insert(bills).values({
        billNo: billData.billNo,
        companyName: billData.companyName,
        billDate: billData.billDate,
        totalAmount: billData.totalAmount,
        finalized: billData.finalized
      }).returning();

      if (billData.items && billData.items.length > 0) {
        await tx.insert(billItems).values(
          billData.items.map(item => ({ ...item, billId: newBill.id }))
        );
      }
      
      return newBill;
    });
  }

  async getSales(filters?: { 
    billNo?: string, 
    companyName?: string, 
    from?: string, 
    to?: string,
    colour?: string,
    illai?: string,
    lengthMin?: number,
    lengthMax?: number
  }): Promise<BillWithItems[]> {
    // This is a bit complex with standard filters, simplified approach:
    // First get bills matching main criteria
    let billConditions = [];
    if (filters?.billNo) billConditions.push(eq(bills.billNo, filters.billNo));
    if (filters?.companyName) billConditions.push(sql`${bills.companyName} ILIKE ${`%${filters.companyName}%`}`);
    if (filters?.from) billConditions.push(gte(bills.billDate, filters.from));
    if (filters?.to) billConditions.push(lte(bills.billDate, filters.to));

    // If item filters exist, we need to join or filter IDs
    if (filters?.colour || filters?.illai || filters?.lengthMin || filters?.lengthMax) {
      const itemConditions = [];
      if (filters.colour) itemConditions.push(sql`${billItems.colour} ILIKE ${`%${filters.colour}%`}`);
      if (filters.illai) itemConditions.push(eq(billItems.illai, filters.illai));
      if (filters.lengthMin) itemConditions.push(gte(billItems.lengthM, filters.lengthMin.toString()));
      if (filters.lengthMax) itemConditions.push(lte(billItems.lengthM, filters.lengthMax.toString()));

      const matchingItems = await db.select({ billId: billItems.billId })
        .from(billItems)
        .where(and(...itemConditions));
      
      const billIds = [...new Set(matchingItems.map(i => i.billId))];
      if (billIds.length === 0) return [];
      
      billConditions.push(inArray(bills.id, billIds));
    }

    const matchingBills = await db.select()
      .from(bills)
      .where(and(...billConditions))
      .orderBy(desc(bills.billDate));

    // Fetch items for these bills to return full objects
    const result: BillWithItems[] = [];
    for (const bill of matchingBills) {
      const items = await db.select().from(billItems).where(eq(billItems.billId, bill.id));
      result.push({ ...bill, items });
    }
    
    return result;
  }

  async getPurchases(filters?: { from?: string, to?: string, colour?: string }): Promise<Purchase[]> {
    let conditions = [];
    if (filters?.from) conditions.push(gte(purchases.purchaseDate, filters.from));
    if (filters?.to) conditions.push(lte(purchases.purchaseDate, filters.to));

    if (filters?.colour) {
      const matchingItems = await db.select({ purchaseId: purchaseItems.purchaseId })
        .from(purchaseItems)
        .where(sql`${purchaseItems.colour} ILIKE ${`%${filters.colour}%`}`);
      
      const purchaseIds = [...new Set(matchingItems.map(i => i.purchaseId))];
      if (purchaseIds.length === 0) return [];
      
      conditions.push(inArray(purchases.id, purchaseIds));
    }

    return await db.select()
      .from(purchases)
      .where(and(...conditions))
      .orderBy(desc(purchases.purchaseDate), desc(purchases.createdAt));
  }

  async getPurchase(id: number): Promise<PurchaseWithItems | undefined> {
    const [purchase] = await db.select().from(purchases).where(eq(purchases.id, id));
    if (!purchase) return undefined;

    const items = await db.select().from(purchaseItems).where(eq(purchaseItems.purchaseId, id));
    return { ...purchase, items };
  }

  async createPurchase(purchaseData: CreatePurchaseRequest): Promise<Purchase> {
    return await db.transaction(async (tx) => {
      const [newPurchase] = await tx.insert(purchases).values({
        purchaseRefNo: purchaseData.purchaseRefNo,
        supplierName: purchaseData.supplierName,
        purchaseDate: purchaseData.purchaseDate,
        totalAmount: purchaseData.totalAmount,
      }).returning();

      if (purchaseData.items && purchaseData.items.length > 0) {
        await tx.insert(purchaseItems).values(
          purchaseData.items.map(item => ({ ...item, purchaseId: newPurchase.id }))
        );
      }
      
      return newPurchase;
    });
  }

  async getFrequentColours(limit: number): Promise<string[]> {
    // Combine colors from bills and purchases
    const billColours = await db.select({ colour: billItems.colour })
      .from(billItems)
      .limit(limit * 2);
      
    const purchaseColours = await db.select({ colour: purchaseItems.colour })
      .from(purchaseItems)
      .limit(limit * 2);

    const allColours = [...billColours, ...purchaseColours].map(c => c.colour);
    
    // Count frequency
    const frequency: Record<string, number> = {};
    allColours.forEach(c => {
      frequency[c] = (frequency[c] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([colour]) => colour);
  }
}

export const storage = new DatabaseStorage();
