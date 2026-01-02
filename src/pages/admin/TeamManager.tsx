import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Save, X, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  image_url: string | null;
  is_visible: boolean;
}

const TeamManager = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    bio: "",
    image_url: "",
    is_visible: true,
  });
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("created_at", { ascending: true });

    if (data && !error) {
      setTeamMembers(data);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    if (!formData.name.trim() || !formData.role.trim()) {
      toast({ title: "Name and Role are required", variant: "destructive" });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      role: formData.role.trim(),
      bio: formData.bio.trim() || null,
      image_url: formData.image_url.trim() || null,
      is_visible: formData.is_visible,
    };

    if (editingId) {
      const { error } = await supabase
        .from("team_members")
        .update(payload)
        .eq("id", editingId);

      if (error) {
        toast({ title: "Update failed", description: error.message, variant: "destructive" });
        return;
      }
      toast({ title: "Team member updated" });
    } else {
      const { error } = await supabase.from("team_members").insert(payload);

      if (error) {
        toast({ title: "Add failed", description: error.message, variant: "destructive" });
        return;
      }
      toast({ title: "Team member added" });
    }

    resetForm();
    fetchTeamMembers();
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    if (!confirm("Delete this team member?")) return;

    const { error } = await supabase.from("team_members").delete().eq("id", id);

    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Team member deleted" });
    fetchTeamMembers();
  };

  const handleEdit = (member: TeamMember) => {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      role: member.role,
      bio: member.bio || "",
      image_url: member.image_url || "",
      is_visible: member.is_visible,
    });
    setIsAdding(true);
  };

  const toggleVisibility = async (member: TeamMember) => {
    if (!isAdmin) return;

    const { error } = await supabase
      .from("team_members")
      .update({ is_visible: !member.is_visible })
      .eq("id", member.id);

    if (error) {
      toast({ title: "Update failed", variant: "destructive" });
      return;
    }

    fetchTeamMembers();
  };

  const resetForm = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData({ name: "", role: "", bio: "", image_url: "", is_visible: true });
  };

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Team Manager
          </h1>
          <p className="text-muted-foreground mt-1">Manage your team members</p>
        </div>
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        )}
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="p-6 rounded-xl bg-card border border-border mb-8">
          <h3 className="font-heading text-lg font-semibold mb-4">
            {editingId ? "Edit Team Member" : "Add New Team Member"}
          </h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <Input
              placeholder="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-surface border-border"
            />
            <Input
              placeholder="Role (e.g., Founder & Architect)"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="bg-surface border-border"
            />
          </div>
          <Textarea
            placeholder="Bio (optional)"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={3}
            className="bg-surface border-border mb-4"
          />
          <Input
            placeholder="Image URL (optional)"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            className="bg-surface border-border mb-4"
          />
          <div className="flex items-center gap-2 mb-4">
            <Switch
              checked={formData.is_visible}
              onCheckedChange={(checked) => setFormData({ ...formData, is_visible: checked })}
            />
            <span className="text-sm text-muted-foreground">Visible on public site</span>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button onClick={resetForm} variant="outline">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Team List */}
      <div className="space-y-4">
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className={`p-4 rounded-xl bg-card border ${member.is_visible ? "border-border" : "border-muted opacity-60"}`}
          >
            <div className="flex items-center gap-4">
              {member.image_url ? (
                <img
                  src={member.image_url}
                  alt={member.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="font-heading text-xl font-bold text-primary">
                    {member.name.charAt(0)}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <h4 className="font-heading font-semibold text-foreground">{member.name}</h4>
                <p className="text-sm text-primary">{member.role}</p>
                {member.bio && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{member.bio}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={member.is_visible}
                  onCheckedChange={() => toggleVisibility(member)}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(member)}
                  className="text-primary hover:bg-primary/10"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(member.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {teamMembers.length === 0 && !isAdding && (
          <div className="text-center py-12 text-muted-foreground">
            No team members yet. Add your first team member above.
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamManager;
