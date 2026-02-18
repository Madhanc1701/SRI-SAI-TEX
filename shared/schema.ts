import { pgTable, text, serial, integer, boolean, timestamp, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const bills = pgTable("bills", {
  id: serial("id").primaryKey(),
  billNo: text("bill_no").notNull().unique(),
  companyName: text("company_name").notNull(),
  billDate: date("bill_date").notNull().defaultNow(),
  totalAmount: numeric("total_amount").notNull(),
  finalized: boolean("finalized").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const billItems = pgTable("bill_items", {
  id: serial("id").primaryKey(),
  billId: integer("bill_id").notNull().references(() => bills.id),
  slNo: integer("sl_no").notNull(),
  colour: text("colour").notNull(),
  illai: text("illai").notNull(), // Count/Illai can be alphanumeric
  lengthM: numeric("length_m").notNull(),
  quantity: numeric("quantity").notNull(),
  amount: numeric("amount").notNull(),
});

export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  purchaseRefNo: text("purchase_ref_no").notNull(),
  supplierName: text("supplier_name"),
  purchaseDate: date("purchase_date").notNull().defaultNow(),
  totalAmount: numeric("total_amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchaseItems = pgTable("purchase_items", {
  id: serial("id").primaryKey(),
  purchaseId: integer("purchase_id").notNull().references(() => purchases.id),
  slNo: integer("sl_no").notNull(),
  colour: text("colour").notNull(),
  illai: text("illai").notNull(),
  lengthM: numeric("length_m").notNull(),
  quantity: numeric("quantity").notNull(),
  amount: numeric("amount").notNull(),
});

// === RELATIONS ===

export const billsRelations = relations(bills, ({ many }) => ({
  items: many(billItems),
}));

export const billItemsRelations = relations(billItems, ({ one }) => ({
  bill: one(bills, {
    fields: [billItems.billId],
    references: [bills.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ many }) => ({
  items: many(purchaseItems),
}));

export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  purchase: one(purchases, {
    fields: [purchaseItems.purchaseId],
    references: [purchases.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertUserSchema = createInsertSchema(users);
export const insertBillSchema = createInsertSchema(bills).omit({ id: true, createdAt: true });
export const insertBillItemSchema = createInsertSchema(billItems).omit({ id: true });
export const insertPurchaseSchema = createInsertSchema(purchases).omit({ id: true, createdAt: true });
export const insertPurchaseItemSchema = createInsertSchema(purchaseItems).omit({ id: true });

// === EXPLICIT API TYPES ===

export type User = typeof users.$inferSelect;
export type Bill = typeof bills.$inferSelect;
export type BillItem = typeof billItems.$inferSelect;
export type Purchase = typeof purchases.$inferSelect;
export type PurchaseItem = typeof purchaseItems.$inferSelect;

// Composite types for API responses
export type BillWithItems = Bill & { items: BillItem[] };
export type PurchaseWithItems = Purchase & { items: PurchaseItem[] };

// Request types
export const createBillSchema = insertBillSchema.extend({
  items: z.array(insertBillItemSchema.omit({ billId: true })),
});
export type CreateBillRequest = z.infer<typeof createBillSchema>;

export const createPurchaseSchema = insertPurchaseSchema.extend({
  items: z.array(insertPurchaseItemSchema.omit({ purchaseId: true })),
});
export type CreatePurchaseRequest = z.infer<typeof createPurchaseSchema>;

export const dateRangeSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});
