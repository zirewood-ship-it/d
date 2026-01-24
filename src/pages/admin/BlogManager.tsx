import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";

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

const BlogManager = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  const emptyBlog: Omit<Blog, "id"> = {
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "",
    author: "Codaptive Solutions Team",
    published_at: null,
    is_published: false,
  };

  const [formData, setFormData] = useState<Omit<Blog, "id">>(emptyBlog);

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
      const dataToSave = {
        ...formData,
        published_at:
          formData.is_published && !formData.published_at ? new Date().toISOString() : formData.published_at,
      };

      if (editingBlog) {
        const { error } = await supabase.from("blogs").update(dataToSave).eq("id", editingBlog.id);

        if (error) throw error;
        toast({ title: "Blog updated successfully" });
      } else {
        const { error } = await supabase.from("blogs").insert(dataToSave);
        if (error) throw error;
        toast({ title: "Blog created successfully" });
      }

      setEditingBlog(null);
      setIsCreating(false);
      setFormData(emptyBlog);
      fetchBlogs();
    } catch (error: any) {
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

  const togglePublished = async (blog: Blog) => {
    try {
      const { error } = await supabase
        .from("blogs")
        .update({
          is_published: !blog.is_published,
          published_at: !blog.is_published ? new Date().toISOString() : blog.published_at,
        })
        .eq("id", blog.id);

      if (error) throw error;
      toast({ title: blog.is_published ? "Blog unpublished" : "Blog published" });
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

            <div>
              <Label htmlFor="cover_image">Cover Image</Label>
              <div className="flex flex-col gap-3">
                <Input
                  id="cover_image"
                  type="file"
                  accept="image/*"
                  className="cursor-pointer"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      // 1. Create a local URL for immediate preview
                      const previewUrl = URL.createObjectURL(file);

                      // 2. Update state (Keep the file for uploading, preview for showing)
                      setFormData({
                        ...formData,
                        cover_image: previewUrl,
                        cover_image_file: file, // You will need to upload this file later
                      });
                    }
                  }}
                />

                {/* Preview Area */}
                {formData.cover_image && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                    <img src={formData.cover_image} alt="Cover preview" className="h-full w-full object-cover" />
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
