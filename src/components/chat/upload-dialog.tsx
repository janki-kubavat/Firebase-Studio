"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Upload } from 'lucide-react';
import { useState, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

interface UploadDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUploadSuccess: (note: { title: string; content: string; fileType: string }) => void;
}

export default function UploadDialog({ isOpen, onOpenChange, onUploadSuccess }: UploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
        setFile(selectedFile);
    }
  };

  const handleFileUpload = useCallback(async () => {
    if (!file) {
      toast({ title: "No file selected", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    toast({ title: "Processing file...", description: file.name });
    
    try {
      // For now, we only support text-based files.
      // A full implementation would require a more robust parsing library for PDFs/DOCX.
      const supportedTypes = ['text/plain', 'text/markdown', 'text/csv', 'application/json'];
      if (!supportedTypes.includes(file.type) && !file.name.endsWith('.txt')) {
           toast({ title: "Unsupported File Type", description: "For now, only text-based files (.txt, .md) are supported for direct content analysis.", variant: "destructive"});
           setIsProcessing(false);
           return;
      }

      const fileContent = await file.text();
      
      onUploadSuccess({
        title: file.name,
        content: fileContent,
        fileType: file.type || 'txt',
      });
      
      onOpenChange(false); // Close dialog on success
    } catch (error) {
      console.error("File processing error:", error);
      toast({ title: "Error processing file", description: "Could not read the file content. Please ensure it's a text-based file.", variant: "destructive"});
    } finally {
      setIsProcessing(false);
    }
  }, [file, onUploadSuccess, onOpenChange, toast]);

  // Cleanup state when dialog is closed
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setFile(null);
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a Note</DialogTitle>
          <DialogDescription>
            Upload a text file (.txt, .md). The content will be attached to your next message for the AI to use as context.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="file-upload" className="cursor-pointer rounded-lg border-2 border-dashed border-muted-foreground/50 p-6 text-center text-muted-foreground hover:border-primary hover:text-primary block">
                    {file ? (
                    <div className="flex flex-col items-center gap-2">
                        <FileText className="h-8 w-8" />
                        <span className="font-semibold">{file.name}</span>
                        <span className="text-xs text-muted-foreground">{Math.round(file.size / 1024)} KB</span>
                    </div>
                    ) : (
                    <div className="flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8" />
                        <p>Click to browse files</p>
                        <p className="text-xs">.txt, .md, .csv</p>
                    </div>
                    )}
                </Label>
                <Input
                    id="file-upload"
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".txt,.md,.csv,text/plain,text/markdown,text/csv"
                    onChange={handleFileChange}
                    disabled={isProcessing}
                />
            </div>
            <Button onClick={handleFileUpload} className="w-full" disabled={!file || isProcessing}>
                {isProcessing ? 'Processing...' : 'Attach File'}
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
