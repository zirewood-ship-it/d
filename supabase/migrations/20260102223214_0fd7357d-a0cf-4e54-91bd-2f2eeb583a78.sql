-- Add UPDATE policy for contacts table (admin only)
CREATE POLICY "Admins can update contacts" 
ON public.contacts 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));