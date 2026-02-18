import type { Express } from "express";
import type { Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import PdfPrinter from "pdfmake";

// --- PDF Generation Helper ---
function generateBillPDF(bill: any, res: any) {
  const fonts = {
    Roboto: {
      normal: 'node_modules/roboto-font/fonts/Roboto/roboto-regular.woff',
      bold: 'node_modules/roboto-font/fonts/Roboto/roboto-medium.woff',
      italics: 'node_modules/roboto-font/fonts/Roboto/roboto-italic.woff',
      bolditalics: 'node_modules/roboto-font/fonts/Roboto/roboto-mediumitalic.woff'
    }
  };

  // Basic mock for fonts if actual files missing in environment, 
  // but we will try to install roboto-font package.
  // Ideally, use standard fonts or provide base64.
  
  // For Replit environment, we'll assume standard fonts or use a different approach 
  // if this fails. But let's try standard definition.
  
  const printer = new PdfPrinter(fonts);

  const docDefinition = {
    content: [
      { text: 'SRI SAI TEX', style: 'header', alignment: 'center' },
      { text: 'Textile Manufacturers & Exporters', style: 'subheader', alignment: 'center', margin: [0, 0, 0, 20] },
      
      {
        columns: [
          {
            width: '*',
            text: [
              { text: 'Bill No: ', bold: true }, bill.billNo, '\n',
              { text: 'Date: ', bold: true }, new Date(bill.billDate).toLocaleDateString()
            ]
          },
          {
            width: '*',
            alignment: 'right',
            text: [
              { text: 'To: ', bold: true }, '\n',
              bill.companyName
            ]
          }
        ]
      },
      
      { text: '\n' },
      
      {
        table: {
          headerRows: 1,
          widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto'],
          body: [
            [{ text: 'Sl.No', bold: true }, { text: 'Colour', bold: true }, { text: 'Illai', bold: true }, { text: 'Length(m)', bold: true }, { text: 'Qty', bold: true }, { text: 'Amount', bold: true }],
            ...bill.items.map((item: any) => [
              item.slNo,
              item.colour,
              item.illai,
              item.lengthM,
              item.quantity,
              item.amount
            ]),
            [{ text: 'Total', colSpan: 5, bold: true, alignment: 'right' }, {}, {}, {}, {}, { text: bill.totalAmount, bold: true }]
          ]
        }
      },
      
      { text: '\n\n\n' },
      
      {
        columns: [
          { width: '*', text: '' },
          { width: 'auto', text: 'Authorized Signature', alignment: 'right', decoration: 'overline' }
        ]
      }
    ],
    styles: {
      header: { fontSize: 18, bold: true },
      subheader: { fontSize: 12, italics: true }
    }
  };

  const pdfDoc = printer.createPdfKitDocument(docDefinition);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=bill-${bill.billNo}.pdf`);
  pdfDoc.pipe(res);
  pdfDoc.end();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth (Passport)
  setupAuth(app);

  // Middleware to check auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Unauthorized" });
  };

  // Bills
  app.get(api.bills.list.path, requireAuth, async (req, res) => {
    const filters = api.bills.list.input?.parse(req.query);
    const bills = await storage.getBills(filters);
    res.json(bills);
  });

  app.get(api.bills.get.path, requireAuth, async (req, res) => {
    const bill = await storage.getBill(Number(req.params.id));
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json(bill);
  });

  app.post(api.bills.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.bills.create.input.parse(req.body);
      const bill = await storage.createBill(input);
      res.status(201).json(bill);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get('/api/bills/:id/pdf', requireAuth, async (req, res) => {
    const bill = await storage.getBill(Number(req.params.id));
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    
    try {
      generateBillPDF(bill, res);
    } catch (e) {
      console.error("PDF Gen Error:", e);
      res.status(500).json({ message: "Error generating PDF" });
    }
  });

  // Sales (derived)
  app.get(api.sales.list.path, requireAuth, async (req, res) => {
    // Need to manually parse query params because some are numbers
    const query = {
      ...req.query,
      lengthMin: req.query.lengthMin ? Number(req.query.lengthMin) : undefined,
      lengthMax: req.query.lengthMax ? Number(req.query.lengthMax) : undefined,
    };
    
    const filters = api.sales.list.input?.parse(query);
    const sales = await storage.getSales(filters);
    res.json(sales);
  });

  // Purchases
  app.get(api.purchases.list.path, requireAuth, async (req, res) => {
    const filters = api.purchases.list.input?.parse(req.query);
    const purchases = await storage.getPurchases(filters);
    res.json(purchases);
  });

  app.get(api.purchases.get.path, requireAuth, async (req, res) => {
    const purchase = await storage.getPurchase(Number(req.params.id));
    if (!purchase) return res.status(404).json({ message: "Purchase not found" });
    res.json(purchase);
  });

  app.post(api.purchases.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.purchases.create.input.parse(req.body);
      const purchase = await storage.createPurchase(input);
      res.status(201).json(purchase);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Meta
  app.get(api.meta.frequentColours.path, requireAuth, async (req, res) => {
    const limit = req.query.limit ? Number(req.query.limit) : 5;
    const colours = await storage.getFrequentColours(limit);
    res.json(colours);
  });

  return httpServer;
}
