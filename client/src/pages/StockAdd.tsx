import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreatePurchase, useFrequentColours } from "@/hooks/use-purchases";
import { useLocation } from "wouter";
import { 
  PackagePlus, 
  Save, 
  Trash2, 
  Plus, 
  Calculator,
  Loader2,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  purchaseRefNo: z.string().min(1, "Ref No is required"),
  supplierName: z.string().optional(),
  purchaseDate: z.string().default(() => new Date().toISOString().split('T')[0]),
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

export default function StockAdd() {
  const [, setLocation] = useLocation();
  const { mutate: createPurchase, isPending } = useCreatePurchase();
  const { data: frequentColours } = useFrequentColours();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      purchaseRefNo: `PUR-${Math.floor(Math.random() * 10000)}`,
      supplierName: "",
      purchaseDate: new Date().toISOString().split('T')[0],
      items: [
        { slNo: 1, colour: "", illai: "", lengthM: 0, quantity: 0, amount: 0 }
      ]
    }
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchItems = form.watch("items");
  const totalAmount = watchItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const onSubmit = (data: FormValues) => {
    const validItems = data.items.filter(item => item.colour && item.amount > 0);
    if (validItems.length === 0) return;

    createPurchase({
      ...data,
      totalAmount: String(totalAmount),
      items: validItems.map(item => ({
        ...item,
        lengthM: String(item.lengthM),
        quantity: String(item.quantity),
        amount: String(item.amount)
      }))
    }, {
      onSuccess: () => setLocation("/stock/tracking")
    });
  };

  const addFrequentItem = (colour: string) => {
    // If the last item is empty, fill it. Otherwise add new.
    const lastIdx = fields.length - 1;
    const lastItem = watchItems[lastIdx];
    
    if (!lastItem.colour && !lastItem.amount) {
      update(lastIdx, { ...lastItem, colour });
    } else {
      append({ 
        slNo: fields.length + 1, 
        colour, 
        illai: "", 
        lengthM: 0, 
        quantity: 0, 
        amount: 0 
      });
    }
  };

  return (
    <div className="container max-w-4xl mx-auto pb-24 md:pb-8 animate-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Add Stock</h1>
          <p className="text-muted-foreground">Record new material purchases</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card className="border-border/60 shadow-md">
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Reference No</Label>
                  <Input {...form.register("purchaseRefNo")} className="font-mono bg-muted/30" />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" {...form.register("purchaseDate")} className="bg-muted/30" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Supplier Name (Optional)</Label>
                  <Input {...form.register("supplierName")} className="bg-muted/30" placeholder="e.g. ABC Textiles Ltd." />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-md overflow-hidden">
              <div className="bg-muted/40 border-b border-border px-6 py-3">
                 <h3 className="font-semibold text-sm">Stock Items</h3>
              </div>
              <div className="p-0">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">#{index + 1}</span>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-destructive/50 hover:text-destructive"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      <div className="md:col-span-2 space-y-1">
                        <Label className="text-xs text-muted-foreground">Colour</Label>
                        <Input {...form.register(`items.${index}.colour`)} placeholder="Name" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Illai</Label>
                        <Input {...form.register(`items.${index}.illai`)} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Len(m)</Label>
                        <Input type="number" step="0.01" {...form.register(`items.${index}.lengthM`)} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Qty</Label>
                        <Input type="number" step="0.01" {...form.register(`items.${index}.quantity`)} />
                      </div>
                      <div className="col-span-2 md:col-span-5 pt-2 flex items-center justify-end gap-3">
                         <span className="text-xs text-muted-foreground">Amount:</span>
                         <Input 
                           type="number" 
                           step="0.01" 
                           {...form.register(`items.${index}.amount`)} 
                           className="w-32 text-right font-medium"
                           placeholder="0.00"
                         />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-muted/10 border-t border-border flex justify-center">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-muted-foreground border-dashed border border-border"
                  onClick={() => append({ slNo: fields.length + 1, colour: "", illai: "", lengthM: 0, quantity: 0, amount: 0 })}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Item
                </Button>
              </div>
            </Card>

            <div className="sticky bottom-4 z-10">
              <Card className="bg-primary text-primary-foreground shadow-xl shadow-primary/20 border-none">
                <CardContent className="p-4 flex items-center justify-between">
                   <div>
                     <p className="text-xs opacity-80 font-medium uppercase">Total Purchase Value</p>
                     <p className="text-2xl font-bold font-heading">₹ {totalAmount.toLocaleString()}</p>
                   </div>
                   <Button 
                     size="lg" 
                     className="bg-white text-primary hover:bg-white/90 shadow-none border-none font-bold"
                     disabled={isPending}
                   >
                     {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Entry"}
                   </Button>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <Card className="border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" /> 
                Frequent Colours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {frequentColours?.map((colour) => (
                  <Badge 
                    key={colour} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors px-3 py-1.5"
                    onClick={() => addFrequentItem(colour)}
                  >
                    {colour}
                  </Badge>
                ))}
                {!frequentColours?.length && (
                  <p className="text-xs text-muted-foreground">No frequent items yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
