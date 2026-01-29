import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, X, Save, Upload, Loader2, Image as ImageIcon, Sparkles, Wand2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface Project {
  id: string;
  title: string;
  category: string;
  image_url: string | null;
  project_link: string | null;
  tech_stack: string[];
  description: string | null;
  is_featured: boolean;
}

const emptyProject: Omit<Project, "id"> = {
  title: "",
  category: "",
  image_url: null,
  project_link: null,
  tech_stack: [],
  description: null,
  is_featured: false,
};

const ProjectsManager = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<Omit<Project, "id">>(emptyProject);
  const [techStackInput, setTechStackInput] = useState("");
  
  // States for uploads and AI generation
  const [uploading, setUploading] = useState(false);
  const [generatingSeo, setGeneratingSeo] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [metaDescription, setMetaDescription] = useState("");
  const [imagePrompt, setImagePrompt] = useState("");
  
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  const { data: projects = [], isLoading: loading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Project[];
    },
  });

  const openCreateDialog = () => {
    setEditingProject(null);
    setFormData(emptyProject);
    setTechStackInput("");
    setGeneratedTags([]);
    setMetaDescription("");
    setImagePrompt("");
    setDialogOpen(true);
  };

  const openEditDialog = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      category: project.category,
      image_url: project.image_url,
      project_link: project.project_link,
      tech_stack: project.tech_stack || [],
      description: project.description,
      is_featured: project.is_featured,
    });
    setTechStackInput((project.tech_stack || []).join(", "));
    setGeneratedTags([]);
    setMetaDescription("");
    setImagePrompt("");
    setDialogOpen(true);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        return;
      }
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      setUploading(true);

      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('project-images')
        .getPublicUrl(filePath);

      setFormData({ ...formData, image_url: data.publicUrl });
      toast({ title: "Image uploaded successfully" });

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ 
        title: "Error uploading image", 
        description: errorMessage, 
        variant: "destructive" 
      });
    } finally {
      setUploading(false);
    }
  };

  // Generate SEO content using AI
  const generateSeoContent = async () => {
    if (!formData.title) {
      toast({ title: "Please enter a project title first", variant: "destructive" });
      return;
    }

    setGeneratingSeo(true);
    try {
      const techStack = techStackInput.split(",").map((t) => t.trim()).filter(Boolean);
      
      const { data, error } = await supabase.functions.invoke("generate-project-seo", {
        body: {
          title: formData.title,
          category: formData.category,
          techStack,
        },
      });

      if (error) throw error;

      if (data.description) {
        setFormData((prev) => ({ ...prev, description: data.description }));
      }
      if (data.tags) {
        setGeneratedTags(data.tags);
        setTechStackInput(data.tags.slice(0, 5).join(", "));
      }
      if (data.metaDescription) {
        setMetaDescription(data.metaDescription);
      }
      if (data.imagePrompt) {
        setImagePrompt(data.imagePrompt);
      }

      toast({ title: "SEO content generated!", description: "Review and apply the suggestions" });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to generate SEO";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setGeneratingSeo(false);
    }
  };

  // Generate AI image
  const generateAiImage = async () => {
    if (!imagePrompt && !formData.title) {
      toast({ title: "Generate SEO first or enter a title", variant: "destructive" });
      return;
    }

    setGeneratingImage(true);
    try {
      const prompt = imagePrompt || `Modern tech project showcase for ${formData.title}, featuring ${formData.category || "web development"} with clean UI design`;
      
      const { data, error } = await supabase.functions.invoke("generate-project-image", {
        body: {
          prompt,
          projectTitle: formData.title,
        },
      });

      if (error) throw error;

      if (data.imageUrl) {
        setFormData((prev) => ({ ...prev, image_url: data.imageUrl }));
        toast({ title: "AI image generated!", description: "Image has been set for the project" });
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to generate image";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    const techStack = techStackInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = { ...formData, tech_stack: techStack };

    try {
      if (editingProject) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingProject.id);
        if (error) throw error;
        toast({ title: "Project Updated" });
      } else {
        const { error } = await supabase.from("projects").insert(payload);
        if (error) throw error;
        toast({ title: "Project Created" });
      }

      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    if (!confirm("Delete this project?")) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Project Deleted" });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your portfolio projects</p>
        </div>
        <Button onClick={openCreateDialog} disabled={!isAdmin}>
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      <div className="rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Tech Stack</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No projects yet. Add your first project above.
                </TableCell>
              </TableRow>
            ) : (
              projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    {project.image_url ? (
                      <img 
                        src={project.image_url} 
                        alt={project.title} 
                        className="w-10 h-10 object-cover rounded" 
                      />
                    ) : (
                      <div className="w-10 h-10 bg-secondary rounded flex items-center justify-center">
                        <ImageIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell>{project.category}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(project.tech_stack || []).slice(0, 3).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {project.is_featured ? (
                      <span className="text-accent">Yes</span>
                    ) : (
                      <span className="text-muted-foreground">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEditDialog(project)}
                        disabled={!isAdmin}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(project.id)}
                        disabled={!isAdmin}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProject ? "Edit Project" : "Add Project"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* AI SEO Generation Button */}
            <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    AI SEO Generator
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Auto-generate description, tags, and image prompt
                  </p>
                </div>
                <Button 
                  onClick={generateSeoContent} 
                  disabled={generatingSeo || !formData.title}
                  variant="outline"
                  className="gap-2"
                >
                  {generatingSeo ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                  Generate SEO
                </Button>
              </div>
              
              {generatedTags.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Generated Tags:</p>
                  <div className="flex flex-wrap gap-1">
                    {generatedTags.map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {metaDescription && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-1">Meta Description:</p>
                  <p className="text-sm">{metaDescription}</p>
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Project name"
              />
            </div>

            {/* Category */}
            <div>
              <Label>Category</Label>
              <Input
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                placeholder="e.g., E-Commerce Platform"
              />
            </div>

            {/* Image Upload with AI Generation */}
            <div>
              <Label htmlFor="image-upload">Project Image</Label>
              <div className="flex items-center gap-4 mt-2">
                {formData.image_url && (
                  <div className="relative w-20 h-20 rounded-md overflow-hidden border border-border">
                    <img 
                      src={formData.image_url} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                    />
                    <button 
                      onClick={() => setFormData({...formData, image_url: null})}
                      className="absolute top-0 right-0 bg-destructive text-white p-1 rounded-bl shadow-sm"
                      title="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                
                <div className="flex-1 flex gap-2">
                  <Label 
                    htmlFor="image-upload" 
                    className="flex items-center justify-center flex-1 h-20 border-2 border-dashed border-muted-foreground/25 rounded-md cursor-pointer hover:border-primary/50 transition-colors bg-secondary/50 hover:bg-secondary"
                  >
                    {uploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <Upload className="w-5 h-5" />
                        <span className="text-xs">Upload</span>
                      </div>
                    )}
                  </Label>
                  <Input 
                    id="image-upload" 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  
                  <Button
                    type="button"
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center gap-1 px-4"
                    onClick={generateAiImage}
                    disabled={generatingImage || (!imagePrompt && !formData.title)}
                  >
                    {generatingImage ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    <span className="text-xs">AI Image</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Project Link */}
            <div>
              <Label>Project Link</Label>
              <Input
                value={formData.project_link || ""}
                onChange={(e) =>
                  setFormData({ ...formData, project_link: e.target.value || null })
                }
                placeholder="https://..."
              />
            </div>

            {/* Tech Stack */}
            <div>
              <Label>Tech Stack (comma-separated)</Label>
              <Input
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
                placeholder="React, Node.js, PostgreSQL"
              />
            </div>

            {/* Description */}
            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value || null })
                }
                placeholder="Brief description..."
                rows={3}
              />
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="featured"
                checked={formData.is_featured}
                onChange={(e) =>
                  setFormData({ ...formData, is_featured: e.target.checked })
                }
                className="rounded border-border"
              />
              <Label htmlFor="featured" className="cursor-pointer">
                Featured Project
              </Label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={uploading || generatingImage}>
              {(uploading || generatingImage) ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectsManager;
