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
import { Loader2, Mail, Phone, Clock, MessageSquare, Trash2, CheckCircle } from "lucide-react";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
}

export default function InquiriesManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    const { data, error } = await (supabase
      .from("inquiries" as any) as any)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else if (data) {
      setInquiries(data as any as Inquiry[]);
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await (supabase
      .from("inquiries" as any) as any)
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Status Updated", description: `Inquiry marked as ${newStatus}.` });
      fetchInquiries();
    }
  };

  const deleteInquiry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this message permanently?")) return;
    
    const { error } = await (supabase.from("inquiries" as any) as any).delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Inquiry removed." });
      fetchInquiries();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new": return <Badge className="bg-blue-500">New</Badge>;
      case "read": return <Badge variant="secondary">Read</Badge>;
      case "archived": return <Badge variant="outline">Archived</Badge>;
      default: return <Badge>{status}</Badge>;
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
          <CardTitle>Recent Messages</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow>
              ) : inquiries.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No inquiries found.</TableCell></TableRow>
              ) : (
                inquiries.map((item) => (
                  <TableRow key={item.id} className={item.status === 'new' ? "bg-primary/5 font-medium" : ""}>
                    <TableCell>
                      <div>{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.email}</div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{item.subject || "No Subject"}</TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" onClick={() => {
                            setSelectedInquiry(item);
                            if (item.status === 'new') updateStatus(item.id, 'read');
                          }}>View</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Message from {selectedInquiry?.name}</DialogTitle>
                            <DialogDescription>Received on {selectedInquiry && new Date(selectedInquiry.created_at).toLocaleString()}</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2"><Mail className="w-4 h-4"/> {selectedInquiry?.email}</div>
                              {selectedInquiry?.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4"/> {selectedInquiry.phone}</div>}
                            </div>
                            <div className="p-4 bg-muted rounded-lg whitespace-pre-line text-sm border">
                              <h4 className="font-bold mb-2">Subject: {selectedInquiry?.subject || "N/A"}</h4>
                              {selectedInquiry?.message}
                            </div>
                            <div className="flex justify-between gap-4">
                               <Button variant="outline" className="flex-1" onClick={() => updateStatus(item.id, 'archived')}>Archive</Button>
                               <Button className="flex-1" onClick={() => window.location.href = `mailto:${selectedInquiry?.email}`}>Reply via Email</Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => deleteInquiry(item.id)}>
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