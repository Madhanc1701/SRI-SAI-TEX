import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateBill } from "@/hooks/use-bills";
import { createBillSchema } from "@shared/schema";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  FileText,
  Calculator,
  Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// Extend schema for form usage (zod types match string/number inputs)
const formSchema = z.object({
  billNo: z.string().min(1, "Bill No is required"),
  companyName: z.string().min(1, "Company Name is required"),
  billDate: z.string().default(() => new Date().toISOString().split('T')[0]),
  items: z.array(z.object({
    slNo: z.number(),
    colour: z.string().min(1, "Required"),
    illai: z.string().min(1, "Required"),
    lengthM: z.coerce.number().min(0.01, "Required"),
    quantity: z.coerce.number().min(0.01, "Required"),
    amount: z.coerce.number().min(0, "Required"),
  }))
});

type FormValues = z.infer<typeof formSchema>;

export default function NewBill() {
  const [, setLocation] = useLocation();
  const { mutate: createBill, isPending } = useCreateBill();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      billNo: "",
      companyName: "",
      billDate: new Date().toISOString().split('T')[0],
      items: [
        { slNo: 1, colour: "", illai: "", lengthM: 0, quantity: 0, amount: 0 }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchItems = form.watch("items");
  const totalAmount = watchItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  // Auto-add row when last row is filled
  useEffect(() => {
    const lastItem = watchItems[watchItems.length - 1];
    if (lastItem && lastItem.colour && lastItem.illai && lastItem.lengthM > 0 && lastItem.quantity > 0 && lastItem.amount > 0) {
      append({ 
        slNo: watchItems.length + 1, 
        colour: "", 
        illai: "", 
        lengthM: 0, 
        quantity: 0, 
        amount: 0 
      });
    }
  }, [watchItems, append]);

  const onSubmit = (data: FormValues) => {
    // Filter out empty rows
    const validItems = data.items.filter(item => 
      item.colour && item.amount > 0
    );

    if (validItems.length === 0) {
      return; // TODO: Show error
    }

    createBill({
      ...data,
      totalAmount: String(totalAmount),
      items: validItems.map(item => ({
        ...item,
        lengthM: String(item.lengthM),
        quantity: String(item.quantity),
        amount: String(item.amount)
      }))
    }, {
      onSuccess: () => setLocation("/")
    });
  };

  return (
    <div className="container max-w-4xl mx-auto pb-24 md:pb-10 animate-in">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-heading font-bold">New Bill Invoice</h1>
          <p className="text-muted-foreground text-sm">Fill in the details below to generate a new bill.</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Header Section */}
        <Card className="border-border/60 shadow-md">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="billNo">Bill No</Label>
                <Input {...form.register("billNo")} placeholder="e.g. B-001" className="bg-muted/30 font-mono" />
                {form.formState.errors.billNo && <p className="text-xs text-destructive">{form.formState.errors.billNo.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input {...form.register("companyName")} placeholder="Client Company" className="bg-muted/30" />
                {form.formState.errors.companyName && <p className="text-xs text-destructive">{form.formState.errors.companyName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="billDate">Date</Label>
                <Input type="date" {...form.register("billDate")} className="bg-muted/30" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Items Section */}
        <Card className="border-border/60 shadow-md overflow-hidden">
          <div className="bg-muted/40 border-b border-border px-6 py-3 flex justify-between items-center">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Bill Items
            </h3>
            <div className="text-sm font-medium text-muted-foreground">
              {fields.length} Rows
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/20 text-muted-foreground font-medium">
                <tr>
                  <th className="px-4 py-3 text-left w-12">#</th>
                  <th className="px-4 py-3 text-left min-w-[120px]">Colour</th>
                  <th className="px-4 py-3 text-left w-24">Illai</th>
                  <th className="px-4 py-3 text-right w-24">Length(m)</th>
                  <th className="px-4 py-3 text-right w-24">Qty</th>
                  <th className="px-4 py-3 text-right w-32">Amount</th>
                  <th className="px-4 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {fields.map((field, index) => (
                  <tr key={field.id} className="group hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-2 font-mono text-muted-foreground">{index + 1}</td>
                    <td className="px-4 py-2">
                      <Input 
                        {...form.register(`items.${index}.colour`)} 
                        className="h-8 border-transparent bg-transparent hover:bg-background focus:bg-background focus:border-input transition-all px-2 -mx-2" 
                        placeholder="Colour name"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input 
                        {...form.register(`items.${index}.illai`)} 
                        className="h-8 border-transparent bg-transparent hover:bg-background focus:bg-background focus:border-input transition-all px-2 -mx-2" 
                        placeholder="Count"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input 
                        type="number" 
                        step="0.01"
                        {...form.register(`items.${index}.lengthM`)} 
                        className="h-8 text-right border-transparent bg-transparent hover:bg-background focus:bg-background focus:border-input transition-all px-2 -mx-2" 
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input 
                        type="number" 
                        step="0.01"
                        {...form.register(`items.${index}.quantity`)} 
                        className="h-8 text-right border-transparent bg-transparent hover:bg-background focus:bg-background focus:border-input transition-all px-2 -mx-2" 
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input 
                        type="number"
                        step="0.01" 
                        {...form.register(`items.${index}.amount`)} 
                        className="h-8 text-right font-medium border-transparent bg-transparent hover:bg-background focus:bg-background focus:border-input transition-all px-2 -mx-2" 
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-border bg-muted/10 flex justify-end">
             <Button 
               type="button" 
               variant="outline" 
               size="sm" 
               onClick={() => append({ slNo: fields.length + 1, colour: "", illai: "", lengthM: 0, quantity: 0, amount: 0 })}
               className="text-muted-foreground"
             >
               <Plus className="w-4 h-4 mr-2" /> Add Row Manually
             </Button>
          </div>
        </Card>

        {/* Footer Actions */}
        <div className="fixed bottom-0 left-0 right-0 md:relative bg-background border-t md:border-none p-4 md:p-0 flex flex-col md:flex-row items-center justify-between gap-4 z-20">
          <div className="flex items-center gap-4 w-full md:w-auto p-4 md:p-0 bg-primary/5 rounded-xl border border-primary/10 md:border-none md:bg-transparent">
            <div className="bg-primary/10 p-2.5 rounded-full text-primary hidden md:block">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Total Amount</p>
              <p className="text-2xl md:text-3xl font-bold font-heading text-primary">₹ {totalAmount.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
             <Button 
               type="button" 
               variant="outline" 
               className="flex-1 md:flex-none"
               onClick={() => setLocation("/")}
             >
               Cancel
             </Button>
             <Button 
               type="submit" 
               className="flex-1 md:flex-none min-w-[160px] shadow-lg shadow-primary/20"
               disabled={isPending}
             >
               {isPending ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                   Generating...
                 </>
               ) : (
                 <>
                   <Save className="w-4 h-4 mr-2" />
                   Generate Bill
                 </>
               )}
             </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
