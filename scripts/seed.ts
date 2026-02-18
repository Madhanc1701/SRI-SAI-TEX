import { storage } from "../server/storage";
import { hashPassword } from "../server/auth";

async function seed() {
  console.log("Seeding database...");

  // Create owner user
  const existingUser = await storage.getUserByUsername("owner");
  if (!existingUser) {
    console.log("Creating owner user...");
    const hashedPassword = await hashPassword("owner123");
    await storage.createUser({
      username: "owner",
      password: hashedPassword,
    });
  } else {
    console.log("Owner user already exists.");
  }

  // Create some sample bills if none exist
  const existingBills = await storage.getBills();
  if (existingBills.length === 0) {
    console.log("Creating sample bills...");
    
    // Bill 1
    await storage.createBill({
      billNo: "BILL-001",
      companyName: "Alpha Garments",
      billDate: new Date().toISOString(),
      totalAmount: "15000",
      finalized: true,
      items: [
        { slNo: 1, colour: "Red", illai: "40s", lengthM: "100", quantity: "50", amount: "5000" },
        { slNo: 2, colour: "Blue", illai: "40s", lengthM: "200", quantity: "50", amount: "10000" }
      ]
    });

    // Bill 2
    await storage.createBill({
      billNo: "BILL-002",
      companyName: "Beta Textiles",
      billDate: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      totalAmount: "8000",
      finalized: true,
      items: [
        { slNo: 1, colour: "Green", illai: "30s", lengthM: "150", quantity: "40", amount: "8000" }
      ]
    });
  }

  // Create sample purchases
  const existingPurchases = await storage.getPurchases();
  if (existingPurchases.length === 0) {
    console.log("Creating sample purchases...");
    
    await storage.createPurchase({
      purchaseRefNo: "PUR-001",
      supplierName: "Cotton Kings",
      purchaseDate: new Date().toISOString(),
      totalAmount: "50000",
      items: [
        { slNo: 1, colour: "White", illai: "Raw", lengthM: "1000", quantity: "500", amount: "50000" }
      ]
    });
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
