import { useState, useEffect } from "react";
import { Save, Plus, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AboutData {
  id?: string;
  headline: string;
  story_text: string;
  mission_statement: string;
  image_url: string;
}

interface SocialLink {
  id: string;
  platform_name: string;
  url: string;
  icon_name: string;
  is_active: boolean;
}

const iconOptions = [
  { value: "Linkedin", label: "LinkedIn" },
  { value: "Github", label: "GitHub" },
  { value: "Twitter", label: "Twitter" },
  { value: "Instagram", label: "Instagram" },
  { value: "Facebook", label: "Facebook" },
  { value: "Youtube", label: "YouTube" },
  { value: "Dribbble", label: "Dribbble" },
  { value: "Globe", label: "Website" },
];

const AgencyProfile = () => {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [aboutData, setAboutData] = useState<AboutData>({
    headline: "",
    story_text: "",
    mission_statement: "",
    image_url: "",
  });
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialLink | null>(null);
  const [socialForm, setSocialForm] = useState({
    platform_name: "",
    url: "",
    icon_name: "Globe",
    is_active: true,
  });

  useEffect(() => {
    fetchAboutData();
    fetchSocialLinks();
  }, []);

  const fetchAboutData = async () => {
    const { data } = await supabase
      .from("about_page")
      .select("*")
      .maybeSingle();
    
    if (data) {
      setAboutData({
        id: data.id,
        headline: data.headline,
        story_text: data.story_text || "",
        mission_statement: data.mission_statement || "",
        image_url: data.image_url || "",
      });
    }
  };

  const fetchSocialLinks = async () => {
    const { data } = await supabase
      .from("social_links")
      .select("*")
      .order("created_at", { ascending: true });
    
    if (data) {
      setSocialLinks(data);
    }
  };

  const handleSaveAbout = async () => {
    if (!isAdmin) {
      toast({ title: "Error", description: "Admin access required", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      if (aboutData.id) {
        const { error } = await supabase
          .from("about_page")
          .update({
            headline: aboutData.headline,
            story_text: aboutData.story_text,
            mission_statement: aboutData.mission_statement,
            image_url: aboutData.image_url,
          })
          .eq("id", aboutData.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("about_page")
          .insert({
            headline: aboutData.headline,
            story_text: aboutData.story_text,
            mission_statement: aboutData.mission_statement,
            image_url: aboutData.image_url,
          });

        if (error) throw error;
      }

      toast({ title: "Saved", description: "About page updated successfully" });
      fetchAboutData();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const openSocialDialog = (social?: SocialLink) => {
    if (social) {
      setEditingSocial(social);
      setSocialForm({
        platform_name: social.platform_name,
        url: social.url,
        icon_name: social.icon_name,
        is_active: social.is_active,
      });
    } else {
      setEditingSocial(null);
      setSocialForm({
        platform_name: "",
        url: "",
        icon_name: "Globe",
        is_active: true,
      });
    }
    setDialogOpen(true);
  };

  const handleSaveSocial = async () => {
    if (!isAdmin) {
      toast({ title: "Error", description: "Admin access required", variant: "destructive" });
      return;
    }

    try {
      if (editingSocial) {
        const { error } = await supabase
          .from("social_links")
          .update(socialForm)
          .eq("id", editingSocial.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("social_links")
          .insert(socialForm);

        if (error) throw error;
      }

      toast({ title: "Saved", description: "Social link saved successfully" });
      setDialogOpen(false);
      fetchSocialLinks();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleDeleteSocial = async (id: string) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from("social_links")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast({ title: "Deleted", description: "Social link removed" });
      fetchSocialLinks();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const toggleSocialActive = async (id: string, isActive: boolean) => {
    if (!isAdmin) return;

    try {
      const { error } = await supabase
        .from("social_links")
        .update({ is_active: isActive })
        .eq("id", id);

      if (error) throw error;
      fetchSocialLinks();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
          Agency Profile
        </h1>
        <p className="text-muted-foreground">
          Manage your About page content and social media links.
        </p>
      </div>

      {/* About Page Section */}
      <div className="glassmorphism rounded-xl p-6 mb-8">
        <h2 className="text-xl font-heading font-semibold mb-6">About Page Content</h2>
        
        <div className="space-y-6">
          <div>
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              value={aboutData.headline}
              onChange={(e) => setAboutData({ ...aboutData, headline: e.target.value })}
              placeholder="We Are The Architects..."
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="story">Our Story</Label>
            <Textarea
              id="story"
              value={aboutData.story_text}
              onChange={(e) => setAboutData({ ...aboutData, story_text: e.target.value })}
              placeholder="Tell your agency's story..."
              rows={4}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="mission">Mission Statement</Label>
            <Textarea
              id="mission"
              value={aboutData.mission_statement}
              onChange={(e) => setAboutData({ ...aboutData, mission_statement: e.target.value })}
              placeholder="Our mission is to..."
              rows={3}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="image">Image URL</Label>
            <Input
              id="image"
              value={aboutData.image_url}
              onChange={(e) => setAboutData({ ...aboutData, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="mt-2"
            />
            {aboutData.image_url && (
              <img 
                src={aboutData.image_url} 
                alt="Preview" 
                className="mt-4 w-full max-w-md h-40 object-cover rounded-lg border border-border"
              />
            )}
          </div>

          <Button onClick={handleSaveAbout} disabled={saving || !isAdmin}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save About Page"}
          </Button>
        </div>
      </div>

      {/* Social Links Section */}
      <div className="glassmorphism rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-heading font-semibold">Social Media Links</h2>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => openSocialDialog()} disabled={!isAdmin}>
                <Plus className="w-4 h-4 mr-2" />
                Add Social
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingSocial ? "Edit Social Link" : "Add Social Link"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Platform Name</Label>
                  <Input
                    value={socialForm.platform_name}
                    onChange={(e) => setSocialForm({ ...socialForm, platform_name: e.target.value })}
                    placeholder="LinkedIn"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>URL</Label>
                  <Input
                    value={socialForm.url}
                    onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })}
                    placeholder="https://linkedin.com/company/..."
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>Icon</Label>
                  <Select
                    value={socialForm.icon_name}
                    onValueChange={(value) => setSocialForm({ ...socialForm, icon_name: value })}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((icon) => (
                        <SelectItem key={icon.value} value={icon.value}>
                          {icon.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={socialForm.is_active}
                    onCheckedChange={(checked) => setSocialForm({ ...socialForm, is_active: checked })}
                  />
                  <Label>Active</Label>
                </div>
                <Button onClick={handleSaveSocial} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Platform</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {socialLinks.map((social) => (
              <TableRow key={social.id}>
                <TableCell className="font-medium">{social.platform_name}</TableCell>
                <TableCell>
                  <a 
                    href={social.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    {social.url.substring(0, 30)}...
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </TableCell>
                <TableCell>{social.icon_name}</TableCell>
                <TableCell>
                  <Switch
                    checked={social.is_active}
                    onCheckedChange={(checked) => toggleSocialActive(social.id, checked)}
                    disabled={!isAdmin}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openSocialDialog(social)}
                      disabled={!isAdmin}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteSocial(social.id)}
                      disabled={!isAdmin}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {socialLinks.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No social links configured. Add one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AgencyProfile;
