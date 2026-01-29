import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Users, Target, ImageIcon } from "lucide-react";
import { ImageUpload } from "@/components/ui/ImageUpload"; // ✅ The component we created

interface AboutData {
  id?: string;
  headline: string;
  story_text: string;
  mission_statement: string;
  image_url: string;
}

export default function AboutManager() {
  const [data, setData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: aboutData, error } = await supabase
        .from("about_page")
        .select("*")
        .maybeSingle();

      if (error) throw error;
      
      if (aboutData) {
        setData(aboutData as AboutData);
      } else {
        // Fallback for empty table
        setData({
          headline: "",
          story_text: "",
          mission_statement: "",
          image_url: ""
        });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      // Upsert (Update if exists, Insert if new)
      const { error } = await supabase.from("about_page").upsert({
        id: data.id, // If ID exists, it updates. If null, it creates new (but we likely have one row)
        headline: data.headline,
        story_text: data.story_text,
        mission_statement: data.mission_statement,
        image_url: data.image_url,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast({ title: "Success", description: "About page updated successfully." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;
  if (!data) return <div>No data found.</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit About Page</h1>
          <p className="text-muted-foreground">Manage your story, mission, and team photo.</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <label className="text-sm font-medium">Main Headline</label>
              <Input 
                value={data.headline} 
                onChange={(e) => setData({ ...data, headline: e.target.value })} 
                placeholder="e.g. We Are The Architects..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Story & Mission */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" /> Our Story
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={data.story_text} 
                onChange={(e) => setData({ ...data, story_text: e.target.value })} 
                rows={8}
                placeholder="Tell your origin story..."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-accent" /> Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={data.mission_statement} 
                onChange={(e) => setData({ ...data, mission_statement: e.target.value })} 
                rows={8}
                placeholder="What is your goal?"
              />
            </CardContent>
          </Card>
        </div>

        {/* Team Image */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" /> Team / Culture Image
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-md">
              <ImageUpload
                value={data.image_url}
                onChange={(url) => setData({ ...data, image_url: url })}
                label="Upload a high-quality team photo"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}