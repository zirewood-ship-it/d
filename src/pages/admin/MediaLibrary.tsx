import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload, Trash2, Copy, Image as ImageIcon, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Types for Supabase Storage objects
interface FileObject {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: Record<string, any>;
}

export default function MediaLibrary() {
  const [files, setFiles] = useState<FileObject[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const BUCKET_NAME = "blog_media"; // Make sure this bucket exists in Supabase

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    setLoading(true);
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list();
    
    if (error) {
      toast({ title: "Error loading images", description: error.message, variant: "destructive" });
    } else {
      // Filter out folder placeholders if any
      const cleanFiles = data?.filter(f => f.name !== ".emptyFolderPlaceholder") || [];
      // Sort by newest first
      setFiles(cleanFiles.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    }
    setLoading(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) return;

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      toast({ title: "Success", description: "Image uploaded successfully." });
      fetchImages();
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const copyToClipboard = (fileName: string) => {
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
    navigator.clipboard.writeText(data.publicUrl);
    toast({ title: "Copied!", description: "Image URL copied to clipboard." });
  };

  const handleDelete = async (fileName: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    const { error } = await supabase.storage.from(BUCKET_NAME).remove([fileName]);
    
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Image removed." });
      setFiles(files.filter(f => f.name !== fileName));
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ImageIcon className="w-8 h-8 text-primary" /> Media Library
          </h1>
          <p className="text-muted-foreground">Manage images for your blog posts.</p>
        </div>
        <Button onClick={fetchImages} variant="outline" size="icon">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Upload Area */}
      <Card className="border-dashed border-2 bg-muted/30">
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="bg-background p-4 rounded-full shadow-sm">
            <Upload className="w-8 h-8 text-muted-foreground" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-lg">Upload new image</h3>
            <p className="text-sm text-muted-foreground mb-4">Drag and drop or click to browse</p>
            <div className="relative">
              <Input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileUpload}
                disabled={uploading}
              />
              <Button disabled={uploading}>
                {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {uploading ? "Uploading..." : "Select Image"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Image Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {[1,2,3,4,5].map(i => <div key={i} className="aspect-square bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {files.map((file) => {
            const publicUrl = supabase.storage.from(BUCKET_NAME).getPublicUrl(file.name).data.publicUrl;
            return (
              <div key={file.id} className="group relative aspect-square bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                <img 
                  src={publicUrl} 
                  alt={file.name} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="w-full text-xs"
                    onClick={() => copyToClipboard(file.name)}
                  >
                    <Copy className="w-3 h-3 mr-2" /> Copy URL
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="w-full text-xs"
                    onClick={() => handleDelete(file.name)}
                  >
                    <Trash2 className="w-3 h-3 mr-2" /> Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {!loading && files.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No images found. Upload one to get started.
        </div>
      )}
    </div>
  );
}