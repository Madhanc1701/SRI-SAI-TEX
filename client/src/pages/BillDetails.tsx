import { useRoute, Link } from "wouter";
import { useBill } from "@/hooks/use-bills";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  Printer, 
  Share2, 
  Download,
  Building2,
  Calendar,
  Hash,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function BillDetails() {
  const [, params] = useRoute("/bills/:id");
  const id = Number(params?.id);
  const { data: bill, isLoading } = useBill(id);

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!bill) return <div>Bill not found</div>;

  const handleDownloadPDF = () => {
    // Open PDF generation endpoint in new tab
    // Ideally this would be a proper download link
    window.open(`/api/bills/${id}/pdf`, '_blank');
  };

  return (
    <div className="container max-w-4xl mx-auto pb-20 md:pb-8 animate-in">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-heading font-bold">Bill Details</h1>
            <p className="text-muted-foreground text-sm">View invoice #{bill.billNo}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadPDF}>
            <Printer className="w-4 h-4 mr-2" />
            Print / PDF
          </Button>
          <Button>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border-border/60 shadow-lg print:shadow-none print:border-none">
        {/* Invoice Header */}
        <div className="bg-primary/5 p-8 border-b border-border/60">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold font-heading text-primary">SRI SAI TEX</h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-[200px]">
                Professional Textile Management Solutions
              </p>
            </div>
            <div className="text-right">
              <div className="inline-block bg-white px-3 py-1 rounded-md shadow-sm border border-border/50">
                <p className="text-xs text-muted-foreground uppercase font-semibold">Invoice Total</p>
                <p className="text-xl font-bold font-mono">₹{parseFloat(bill.totalAmount).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bill Meta */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8 bg-card">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-muted rounded-lg">
              <Hash className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase">Bill Number</p>
              <p className="font-semibold text-lg">{bill.billNo}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-muted rounded-lg">
              <Building2 className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase">Billed To</p>
              <p className="font-semibold text-lg">{bill.companyName}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-muted rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase">Date Issued</p>
              <p className="font-semibold text-lg">{format(new Date(bill.billDate), 'MMMM dd, yyyy')}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Items Table */}
        <div className="p-8">
          <h3 className="font-semibold mb-4 text-lg">Line Items</h3>
          <div className="border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">#</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Description</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Illai</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Length(m)</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qty</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {bill.items?.map((item, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 text-muted-foreground">{index + 1}</td>
                    <td className="px-4 py-3 font-medium">{item.colour}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{item.illai}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{parseFloat(item.lengthM)}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{parseFloat(item.quantity)}</td>
                    <td className="px-4 py-3 text-right font-mono font-medium">₹{parseFloat(item.amount).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/10">
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-right font-bold text-muted-foreground">Total</td>
                  <td className="px-4 py-4 text-right font-bold font-mono text-lg text-primary">₹{parseFloat(bill.totalAmount).toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="bg-muted/20 p-8 text-center text-sm text-muted-foreground border-t border-border/50">
          <p>Thank you for your business!</p>
          <p className="mt-1 text-xs">Generated by SRI SAI TEX Management System</p>
        </div>
      </Card>
    </div>
  );
}
