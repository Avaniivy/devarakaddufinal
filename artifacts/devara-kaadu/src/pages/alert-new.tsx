import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Camera, X, ImageIcon, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useCreateAlert, useListGroves, getListAlertsQueryKey } from "@workspace/api-client-react";
import { useUpload } from "@workspace/object-storage-web";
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
  const [uploadedImagePath, setUploadedImagePath] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const { data: groves } = useListGroves({});

  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (response) => {
      setUploadedImagePath(response.objectPath);
      toast({ title: "Photo uploaded", description: "Your photo has been attached to this alert." });
    },
    onError: (err) => {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    },
  });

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
      alertType: "",
      description: "",
      reportedBy: "",
      location: "",
    },
  });

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setImagePreviewUrl(localUrl);
    await uploadFile(file);
  };

  const handleRemovePhoto = () => {
    setUploadedImagePath(null);
    setImagePreviewUrl(null);
  };

  const onSubmit = (values: FormValues) => {
    const selectedGrove = groves?.find((g) => String(g.id) === values.groveId);
    createAlert.mutate({
      data: {
        groveId: values.groveId ? parseInt(values.groveId, 10) : null,
        groveName: selectedGrove?.name ?? null,
        alertType: values.alertType,
        description: values.description,
        reportedBy: values.reportedBy || null,
        location: values.location || null,
        imageUrl: uploadedImagePath ? `/api/storage${uploadedImagePath}` : null,
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/alerts">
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

              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">
                  Attach Photo (optional)
                </label>
                {imagePreviewUrl ? (
                  <div className="relative rounded-lg overflow-hidden border bg-muted">
                    <img
                      src={imagePreviewUrl}
                      alt="Alert photo preview"
                      className="w-full max-h-56 object-cover"
                    />
                    {isUploading && (
                      <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-sm font-medium">{progress}%</span>
                      </div>
                    )}
                    {!isUploading && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="absolute top-2 right-2 bg-background/80 backdrop-blur rounded-full p-1 hover:bg-background transition-colors"
                        aria-label="Remove photo"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    {uploadedImagePath && !isUploading && (
                      <div className="absolute bottom-2 left-2 bg-green-600/90 text-white text-xs px-2 py-1 rounded-full">
                        Uploaded
                      </div>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="photo-upload"
                    className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
                  >
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                      <Camera className="h-6 w-6 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">Click to add a photo</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG, PNG or WEBP up to 10MB</p>
                    </div>
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handlePhotoSelect}
                      data-testid="input-alert-photo"
                    />
                  </label>
                )}
              </div>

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
                  disabled={createAlert.isPending || isUploading}
                  className="flex-1"
                >
                  {createAlert.isPending ? "Submitting..." : isUploading ? "Uploading photo..." : "Submit Alert"}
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
