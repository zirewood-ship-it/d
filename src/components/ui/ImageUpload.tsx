import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, UploadCloud, X, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string) => void;
  disabled?: boolean;
  label?: string;
}

export function ImageUpload({ value, onChange, disabled, label = "Upload Image" }: ImageUploadProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max file size is 2MB.", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("uploads")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("uploads").getPublicUrl(filePath);
      onChange(data.publicUrl);
      toast({ title: "Success", description: "Image uploaded successfully" });
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      {!value ? (
        <div className="border-2 border-dashed border-input hover:border-primary/50 transition-colors rounded-lg p-6 flex flex-col items-center justify-center gap-2 text-center cursor-pointer bg-muted/5 relative">
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            onChange={handleUpload}
            disabled={disabled || loading}
          />
          {loading ? (
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          ) : (
            <div className="bg-primary/10 p-3 rounded-full">
              <UploadCloud className="h-6 w-6 text-primary" />
            </div>
          )}
          <div className="text-sm text-muted-foreground">
            {loading ? "Uploading..." : "Click to upload or drag & drop"}
          </div>
          <div className="text-xs text-muted-foreground/70">
            SVG, PNG, JPG or GIF (max 2MB)
          </div>
        </div>
      ) : (
        <div className="relative rounded-lg border overflow-hidden w-full max-w-[300px] bg-muted/30 group">
          <img 
            src={value} 
            alt="Uploaded preview" 
            className="w-full h-48 object-cover transition-opacity group-hover:opacity-90"
          />
          <div className="absolute top-2 right-2 flex gap-2">
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="h-8 w-8 shadow-sm"
              onClick={() => onChange("")}
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
             <div className="bg-black/60 text-white text-xs px-2 py-1 rounded">
               Uploaded
             </div>
          </div>
        </div>
      )}
    </div>
  );
}