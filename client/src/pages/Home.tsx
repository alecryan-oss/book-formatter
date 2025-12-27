import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ProgressSteps } from "@/components/ProgressSteps";
import { FileUpload } from "@/components/FileUpload";
import { FormattingForm } from "@/components/FormattingForm";
import { CoverDesigner } from "@/components/CoverDesigner";
import { ExportPanel } from "@/components/ExportPanel";
import { PreviewPanel } from "@/components/PreviewPanel";
import { apiRequest } from "@/lib/queryClient";
import {
  bookFormattingSchema,
  coverDesignSchema,
  type BookFormattingOptions,
  type CoverDesignOptions,
  type Chapter,
  type FormattingResult,
  type AiCheckResult,
} from "@shared/schema";
import { BookOpen, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [exportResult, setExportResult] = useState<FormattingResult | null>(null);
  const [aiCheckResult, setAiCheckResult] = useState<AiCheckResult | null>(null);
  const [estimatedPageCount, setEstimatedPageCount] = useState(100);

  const formattingForm = useForm<BookFormattingOptions>({
    resolver: zodResolver(bookFormattingSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      author: "",
      imprintPublisher: "",
      copyrightYear: new Date().getFullYear().toString(),
      dedication: "",
      acknowledgments: "",
      tocStyle: "simple",
      trimSize: "6x9",
      marginOption: "custom",
      titleFont: "same",
      fontFamily: "georgia",
      bodySize: 12,
      chapterTitleSize: 20,
      paragraphIndent: 0.25,
      lineSpacing: "1.5",
      justifyBody: "yes",
      bookType: "paperback",
      paperType: "white",
      enableAiCheck: false,
      exportFormat: "pdf",
      email: "",
    },
  });

  const coverForm = useForm<CoverDesignOptions>({
    resolver: zodResolver(coverDesignSchema),
    defaultValues: {
      frontTitle: "",
      frontSubtitle: "",
      frontAuthor: "",
      spineTitle: "",
      spineAuthor: "",
      backBlurb: "",
      backAuthorBio: "",
      isbn: "",
      trimSize: "6x9",
      pageCount: 100,
      paperType: "white",
      backgroundPrompt: "",
      primaryColor: "#1a365d",
      secondaryColor: "#ffffff",
      titleFontFamily: "playfair",
      generateBackground: false,
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Failed to upload file");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setChapters(data.chapters || []);
      setEstimatedPageCount(data.estimatedPageCount || 100);

      if (data.suggestedTitle) {
        formattingForm.setValue("title", data.suggestedTitle);
        coverForm.setValue("frontTitle", data.suggestedTitle);
      }
      if (data.suggestedAuthor) {
        formattingForm.setValue("author", data.suggestedAuthor);
        coverForm.setValue("frontAuthor", data.suggestedAuthor);
      }

      coverForm.setValue("pageCount", data.estimatedPageCount || 100);

      toast({
        title: "File processed successfully",
        description: `Found ${data.chapters?.length || 0} chapters`,
      });
      setIsProcessingFile(false);
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessingFile(false);
      setSelectedFile(null);
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const formattingOptions = formattingForm.getValues();
      const coverOptions = coverForm.getValues();

      const response = await apiRequest("POST", "/api/format", {
        formattingOptions,
        coverOptions,
        chapters,
      });

      // Parse JSON from response
      return await response.json();
    },
    onSuccess: (data) => {
      setExportResult(data);
      if (data.aiCheckResults) {
        setAiCheckResult(data.aiCheckResults);
      }
      if (data.success) {
        toast({
          title: "Export successful!",
          description: data.downloadUrl 
            ? "Your formatted book is ready to download"
            : "Your book has been sent to your email",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Export failed",
        description: error.message,
        variant: "destructive",
      });
      setExportResult({
        success: false,
        error: error.message,
      });
    },
  });

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setIsProcessingFile(true);
    setChapters([]);
    setExportResult(null);
    setAiCheckResult(null);
    uploadMutation.mutate(file);
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setChapters([]);
    setExportResult(null);
    setAiCheckResult(null);
  }, []);

  const handleExport = async () => {
    setExportResult(null);
    setAiCheckResult(null);
    await exportMutation.mutateAsync();
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedFile !== null && !isProcessingFile;
      case 2:
        return formattingForm.formState.isValid;
      case 3:
        return coverForm.formState.isValid;
      default:
        return true;
    }
  };

  const goToNextStep = () => {
    if (currentStep === 2) {
      const formValues = formattingForm.getValues();
      coverForm.setValue("frontTitle", formValues.title);
      coverForm.setValue("frontSubtitle", formValues.subtitle || "");
      coverForm.setValue("frontAuthor", formValues.author);
      coverForm.setValue("trimSize", formValues.trimSize);
      coverForm.setValue("paperType", formValues.paperType);
    }
    setCurrentStep((s) => Math.min(s + 1, 4));
  };

  const goToPrevStep = () => {
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-semibold">Upload Your Manuscript</h2>
              <p className="text-muted-foreground">
                Upload your book file to get started. We support DOCX, PDF, and TXT formats.
              </p>
            </div>
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              onRemoveFile={handleRemoveFile}
              isProcessing={isProcessingFile}
            />
            {chapters.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Content Analysis</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Detected {chapters.length} chapters, ~{estimatedPageCount} pages
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
              </Card>
            )}
          </div>
        );

      case 2:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold">Format Settings</h2>
                <p className="text-muted-foreground">
                  Configure your book's formatting options following Amazon KDP guidelines.
                </p>
              </div>
              <FormattingForm form={formattingForm} />
            </div>
            <div className="hidden lg:block sticky top-6 h-fit">
              <PreviewPanel
                options={formattingForm.watch()}
                chapters={chapters}
                pageCount={estimatedPageCount}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-semibold">Design Your Cover</h2>
              <p className="text-muted-foreground">
                Create a professional book cover with front, spine, and back panels.
              </p>
            </div>
            <CoverDesigner form={coverForm} />
          </div>
        );

      case 4:
        return (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-semibold">Export Your Book</h2>
              <p className="text-muted-foreground">
                Choose your export format and download your professionally formatted book.
              </p>
            </div>
            <ExportPanel
              form={formattingForm}
              onExport={handleExport}
              isExporting={exportMutation.isPending}
              exportResult={exportResult}
              aiCheckResult={aiCheckResult}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-lg font-semibold hidden sm:block">Book Formatter</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/hr/login")}
              className="gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span className="hidden sm:inline">HR Portal</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container px-4 md:px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <ProgressSteps currentStep={currentStep} onStepClick={setCurrentStep} />

          <div className="min-h-[60vh]">{renderStepContent()}</div>

          <div className="flex items-center justify-between pt-6 border-t">
            <Button
              variant="outline"
              onClick={goToPrevStep}
              disabled={currentStep === 1}
              data-testid="button-prev-step"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            {currentStep < 4 ? (
              <Button
                onClick={goToNextStep}
                disabled={!canProceed()}
                data-testid="button-next-step"
              >
                Continue
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t py-6 mt-12">
        <div className="container px-4 md:px-6">
          <p className="text-center text-sm text-muted-foreground">
            Book Formatter - Professional formatting for Amazon KDP & other platforms
          </p>
        </div>
      </footer>
    </div>
  );
}