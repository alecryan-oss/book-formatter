import { useCallback, useState } from "react";
import { Upload, FileText, X, File, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onRemoveFile: () => void;
  isProcessing?: boolean;
}

const ACCEPTED_TYPES = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "text/plain": [".txt"],
};

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt"];
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function FileUpload({
  onFileSelect,
  selectedFile,
  onRemoveFile,
  isProcessing,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    setError(null);

    const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;
    if (!ACCEPTED_EXTENSIONS.includes(extension)) {
      setError(`Invalid file type. Please upload a ${ACCEPTED_EXTENSIONS.join(", ")} file.`);
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size exceeds 50MB limit.");
      return false;
    }

    return true;
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && validateFile(file)) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      onFileSelect(file);
    }
    e.target.value = "";
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf":
        return <FileText className="w-8 h-8 text-red-500" />;
      case "docx":
        return <File className="w-8 h-8 text-blue-500" />;
      default:
        return <FileText className="w-8 h-8 text-muted-foreground" />;
    }
  };

  if (selectedFile) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-4">
          {getFileIcon(selectedFile.name)}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" data-testid="text-filename">
              {selectedFile.name}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="text-filesize">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <Badge variant="secondary" size="sm">
            {selectedFile.name.split(".").pop()?.toUpperCase()}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRemoveFile}
            disabled={isProcessing}
            data-testid="button-remove-file"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        {isProcessing && (
          <div className="mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Processing file...</span>
            </div>
          </div>
        )}
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative border-2 border-dashed rounded-md p-12 transition-all",
          "flex flex-col items-center justify-center text-center",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted hover-elevate",
          error && "border-destructive"
        )}
        data-testid="dropzone-file-upload"
      >
        <input
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          data-testid="input-file"
          aria-label="Upload file"
        />
        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              "w-16 h-16 rounded-full flex items-center justify-center transition-colors",
              isDragging ? "bg-primary/10" : "bg-muted"
            )}
          >
            <Upload
              className={cn(
                "w-8 h-8 transition-colors",
                isDragging ? "text-primary" : "text-muted-foreground"
              )}
            />
          </div>
          <div>
            <p className="text-lg font-medium">
              {isDragging ? "Drop your file here" : "Drag & drop your manuscript"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse files
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {ACCEPTED_EXTENSIONS.map((ext) => (
              <Badge key={ext} variant="outline" size="sm">
                {ext.toUpperCase().replace(".", "")}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Maximum file size: 50MB</p>
        </div>
      </div>
      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="w-4 h-4" />
          <span data-testid="text-upload-error">{error}</span>
        </div>
      )}
    </div>
  );
}
