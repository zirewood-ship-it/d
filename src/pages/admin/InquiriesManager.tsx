import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Phone, MessageSquare, Trash2, DollarSign, Briefcase } from "lucide-react";

interface Contact {
  id: string;
  name: string;
  email: string;
  phone_number: string | null;
  project_type: string | null;
  budget: string | null;
  message: string | null;
  created_at: string;
}

export default function InquiriesManager() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else if (data) {
      setContacts(data);
    }
    setLoading(false);
  };

  const deleteContact = async (id: string) => {
    if (!confirm("Are you sure you want to delete this inquiry permanently?")) return;
    
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Inquiry removed." });
      fetchContacts();
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <MessageSquare className="h-8 w-8 text-primary" /> Client Inquiries
        </h1>
        <p className="text-muted-foreground">Manage leads and messages from your contact form.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Messages ({contacts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Project Type</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow>
              ) : contacts.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No inquiries found.</TableCell></TableRow>
              ) : (
                contacts.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.email}</div>
                    </TableCell>
                    <TableCell>
                      {item.project_type ? (
                        <Badge variant="secondary" className="text-xs">
                          <Briefcase className="w-3 h-3 mr-1" />
                          {item.project_type}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Not specified</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.budget ? (
                        <Badge variant="outline" className="text-xs">
                          <DollarSign className="w-3 h-3 mr-1" />
                          {item.budget}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Not specified</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" onClick={() => setSelectedContact(item)}>View</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Message from {selectedContact?.name}</DialogTitle>
                            <DialogDescription>Received on {selectedContact && new Date(selectedContact.created_at).toLocaleString()}</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground"/> {selectedContact?.email}</div>
                              {selectedContact?.phone_number && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground"/> {selectedContact.phone_number}</div>}
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-muted-foreground"/>
                                <span className="font-medium">Project:</span> {selectedContact?.project_type || "N/A"}
                              </div>
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-muted-foreground"/>
                                <span className="font-medium">Budget:</span> {selectedContact?.budget || "N/A"}
                              </div>
                            </div>
                            <div className="p-4 bg-muted rounded-lg whitespace-pre-line text-sm border">
                              <h4 className="font-bold mb-2">Message:</h4>
                              {selectedContact?.message || "No message provided."}
                            </div>
                            <div className="flex justify-end gap-4">
                               <Button className="flex-1" onClick={() => window.location.href = `mailto:${selectedContact?.email}`}>
                                 <Mail className="w-4 h-4 mr-2" /> Reply via Email
                               </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => deleteContact(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}