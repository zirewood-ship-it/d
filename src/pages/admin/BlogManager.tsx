import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X, Send } from "lucide-react";
import SeoSuggestor from "@/components/admin/SeoSuggestor";

const SITE_URL = "https://codaptive.online";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  published_at: string | null;
  is_published: boolean;
}

// Extended interface to handle the file object during form editing
interface BlogFormData extends Omit<Blog, "id"> {
  cover_image_file?: File | null;
}

const BlogManager = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  const emptyBlog: BlogFormData = {
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "",
    cover_image_file: null,
    author: "Codaptive Solutions Team",
    published_at: null,
    is_published: false,
  };

  const [formData, setFormData] = useState<BlogFormData>(emptyBlog);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    const { data, error } = await supabase.from("blogs").select("*").order("created_at", { ascending: false });

    if (!error && data) {
      setBlogs(data);
    }
    setLoading(false);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 100);
  };

  const handleTitleChange = (title: string) => {
    setFormData({
      ...formData,
      title,
      slug: generateSlug(title),
    });
  };

  // --- NEW: Handle Image Selection ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setFormData({
        ...formData,
        cover_image: previewUrl,
        cover_image_file: file,
      });
    }
  };

  // --- NEW: Remove selected image ---
  const removeImage = () => {
    setFormData({ ...formData, cover_image: "", cover_image_file: null });
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    if (!formData.title.trim() || !formData.slug.trim()) {
      toast({ title: "Title and slug are required", variant: "destructive" });
      return;
    }

    try {
      let finalCoverImageUrl = formData.cover_image;

      // --- NEW: Upload Logic ---
      // If there is a new file selected, upload it to Supabase Storage first
      if (formData.cover_image_file) {
        const file = formData.cover_image_file;
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        // Upload to 'blog-images' bucket
        const { error: uploadError } = await supabase.storage.from("blog-images").upload(filePath, file);

        if (uploadError) throw uploadError;

        // Get Public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("blog-images").getPublicUrl(filePath);

        finalCoverImageUrl = publicUrl;
      }

      // Prepare data for DB (exclude the file object)
      const dataToSave = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        cover_image: finalCoverImageUrl, // Use the URL (either existing or newly uploaded)
        author: formData.author,
        is_published: formData.is_published,
        published_at:
          formData.is_published && !formData.published_at ? new Date().toISOString() : formData.published_at,
      };

      if (editingBlog) {
        const { error } = await supabase.from("blogs").update(dataToSave).eq("id", editingBlog.id);

        if (error) throw error;
        toast({ title: "Blog updated successfully" });
        
        // If updating and becoming published, submit to indexing
        if (formData.is_published && !editingBlog.is_published) {
          submitToGoogleIndexing(formData.slug);
        }
      } else {
        const { error } = await supabase.from("blogs").insert(dataToSave);
        if (error) throw error;
        toast({ title: "Blog created successfully" });
        
        // If creating as published, submit to indexing
        if (formData.is_published) {
          submitToGoogleIndexing(formData.slug);
        }
      }

      setEditingBlog(null);
      setIsCreating(false);
      setFormData(emptyBlog);
      fetchBlogs();
    } catch (error: any) {
      console.error(error);
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      slug: blog.slug,
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      cover_image: blog.cover_image || "",
      cover_image_file: null, // Reset file on edit load
      author: blog.author || "Codaptive Solutions Team",
      published_at: blog.published_at,
      is_published: blog.is_published,
    });
    setIsCreating(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this blog post?")) return;

    try {
      const { error } = await supabase.from("blogs").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Blog deleted" });
      fetchBlogs();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  // Auto-submit to Google Indexing API
  const submitToGoogleIndexing = async (slug: string) => {
    try {
      const blogUrl = `${SITE_URL}/blog/${slug}`;
      const { error } = await supabase.functions.invoke("google-indexing", {
        body: { url: blogUrl, action: "index" },
      });
      if (error) throw error;
      toast({ title: "Submitted to Google Indexing", description: blogUrl });
    } catch (error: any) {
      console.error("Google Indexing error:", error);
      // Don't block the publish flow, just log the error
      toast({ title: "Indexing submission failed", description: error.message, variant: "destructive" });
    }
  };

  const togglePublished = async (blog: Blog) => {
    try {
      const isPublishing = !blog.is_published;
      const { error } = await supabase
        .from("blogs")
        .update({
          is_published: isPublishing,
          published_at: isPublishing ? new Date().toISOString() : blog.published_at,
        })
        .eq("id", blog.id);

      if (error) throw error;
      toast({ title: isPublishing ? "Blog published" : "Blog unpublished" });
      
      // Auto-submit to Google Indexing when publishing
      if (isPublishing) {
        submitToGoogleIndexing(blog.slug);
      }
      
      fetchBlogs();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const startCreating = () => {
    setIsCreating(true);
    setEditingBlog(null);
    setFormData(emptyBlog);
  };

  const cancelEdit = () => {
    setIsCreating(false);
    setEditingBlog(null);
    setFormData(emptyBlog);
  };

  if (loading) {
    return <div className="p-8 text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Blog Manager</h1>
          <p className="text-muted-foreground mt-1">Create and manage blog posts</p>
        </div>
        {!isCreating && !editingBlog && (
          <Button onClick={startCreating}>
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        )}
      </div>

      {/* Create/Edit Form */}
      {(isCreating || editingBlog) && (
        <div className="mb-8 p-6 rounded-xl bg-card border border-border">
          <h2 className="font-heading text-xl font-semibold mb-4">{editingBlog ? "Edit Post" : "New Post"}</h2>

          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Blog post title"
              />
            </div>

            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="url-friendly-slug"
              />
            </div>

            <div>
              <Label htmlFor="excerpt">Excerpt</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt || ""}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                placeholder="Brief summary for cards..."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="content">Content (HTML supported)</Label>
              <Textarea
                id="content"
                value={formData.content || ""}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Full blog content..."
                rows={10}
              />
            </div>

            {/* --- NEW: Image Upload UI --- */}
            <div>
              <Label htmlFor="cover_image">Cover Image</Label>
              <div className="flex flex-col gap-3 mt-1">
                {!formData.cover_image ? (
                  <div className="flex items-center justify-center w-full">
                    <label
                      htmlFor="cover_image_upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 border-muted-foreground/25"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to upload cover image</p>
                      </div>
                      <Input
                        id="cover_image_upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden border border-border bg-muted">
                    <img src={formData.cover_image} alt="Cover preview" className="w-full h-full object-cover" />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 w-8 h-8"
                      onClick={removeImage}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="author">Author</Label>
              <Input
                id="author"
                value={formData.author || ""}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                placeholder="Author name"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="is_published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
              <Label htmlFor="is_published">Published</Label>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave}>{editingBlog ? "Update" : "Create"}</Button>
              <Button variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </div>

          {/* SEO Suggestor Component */}
          <div className="my-4 p-4 bg-muted/20 rounded-lg">
            <SeoSuggestor
              content={formData.content || ""}
              title={formData.title}
              onApply={(suggestions) => {
                setFormData((prev) => ({
                  ...prev,
                  excerpt: suggestions.metaDescription,
                }));
                toast({ title: "Suggestions applied!" });
              }}
            />
          </div>
        </div>
      )}

      {/* Blog List */}
      <div className="space-y-4">
        {blogs.map((blog) => (
          <div key={blog.id} className="p-4 rounded-xl bg-card border border-border flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">{blog.title}</h3>
                {blog.is_published ? (
                  <span className="px-2 py-0.5 text-xs rounded bg-emerald-500/10 text-emerald-500">Published</span>
                ) : (
                  <span className="px-2 py-0.5 text-xs rounded bg-muted text-muted-foreground">Draft</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">/blog/{blog.slug}</p>
            </div>

            <div className="flex items-center gap-2">
              {!blog.is_published && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => togglePublished(blog)}
                  className="gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish Now
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => togglePublished(blog)}
                title={blog.is_published ? "Unpublish" : "Publish"}
              >
                {blog.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleEdit(blog)}>
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(blog.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {blogs.length === 0 && !isCreating && (
          <div className="text-center py-12 text-muted-foreground">
            No blog posts yet. Click "New Post" to create one.
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogManager;
