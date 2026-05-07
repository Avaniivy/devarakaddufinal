import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useCreateAlert, useListGroves, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  groveId: z.string().optional(),
  groveName: z.string().optional(),
  alertType: z.string().min(1, "Alert type is required"),
  description: z.string().min(10, "Please provide a detailed description (at least 10 characters)"),
  reportedBy: z.string().optional(),
  location: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const ALERT_TYPES = [
  { value: "tree_cutting", label: "Tree Cutting" },
  { value: "waste_dumping", label: "Waste Dumping" },
  { value: "encroachment", label: "Encroachment" },
  { value: "fire", label: "Fire" },
  { value: "other", label: "Other" },
];

export default function AlertNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: groves } = useListGroves({});
  const createAlert = useCreateAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
        toast({ title: "Alert reported", description: "Thank you for helping protect our sacred groves." });
        setLocation("/alerts");
      },
      onError: () => {
        toast({ title: "Failed to submit alert", variant: "destructive" });
      },
    },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      groveId: "",
      groveName: "",
      alertType: "",
      description: "",
      reportedBy: "",
      location: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    const selectedGrove = groves?.find((g) => String(g.id) === values.groveId);
    createAlert.mutate({
      data: {
        groveId: values.groveId ? parseInt(values.groveId, 10) : null,
        groveName: selectedGrove?.name ?? values.groveName ?? null,
        alertType: values.alertType,
        description: values.description,
        reportedBy: values.reportedBy || null,
        location: values.location || null,
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/alerts" data-testid="link-back-to-alerts">
          <ArrowLeft className="h-4 w-4 mr-2" />Back to Alerts
        </Link>
      </Button>

      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold mb-2">Report a Conservation Alert</h1>
        <p className="text-muted-foreground">
          Help protect India's sacred groves by reporting environmental threats. Your report will be reviewed by conservation authorities.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Alert Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="alertType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type of Threat</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-alert-type">
                          <SelectValue placeholder="Select threat type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ALERT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="groveId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sacred Grove (optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-grove">
                          <SelectValue placeholder="Select a grove if known" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="unknown">Unknown / Not listed</SelectItem>
                        {groves?.map((g) => (
                          <SelectItem key={g.id} value={String(g.id)}>{g.name} — {g.district}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        data-testid="input-alert-description"
                        placeholder="Describe what you observed. Include as much detail as possible — what happened, when, and the extent of damage."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location (optional)</FormLabel>
                    <FormControl>
                      <Input data-testid="input-alert-location" placeholder="e.g. Northern edge of grove, near the stream" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reportedBy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name (optional)</FormLabel>
                    <FormControl>
                      <Input data-testid="input-alert-reporter" placeholder="Your name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  data-testid="button-submit-alert"
                  disabled={createAlert.isPending}
                  className="flex-1"
                >
                  {createAlert.isPending ? "Submitting..." : "Submit Alert"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/alerts">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
