import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EXPORT_FORMAT_OPTIONS } from "@/lib/constants";
import type { BookFormattingOptions, FormattingResult, AiCheckResult } from "@shared/schema";
import {
  Download,
  Mail,
  FileText,
  FileType,
  BookOpen,
  Code,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Loader2,
  Sparkles,
} from "lucide-react";

interface ExportPanelProps {
  form: UseFormReturn<BookFormattingOptions>;
  onExport: () => Promise<void>;
  isExporting: boolean;
  exportResult: FormattingResult | null;
  aiCheckResult: AiCheckResult | null;
}

const formatIcons: Record<string, React.ReactNode> = {
  pdf: <FileText className="w-5 h-5" />,
  docx: <FileType className="w-5 h-5" />,
  epub: <BookOpen className="w-5 h-5" />,
  html: <Code className="w-5 h-5" />,
};

export function ExportPanel({
  form,
  onExport,
  isExporting,
  exportResult,
  aiCheckResult,
}: ExportPanelProps) {
  const selectedFormat = form.watch("exportFormat");
  const enableAiCheck = form.watch("enableAiCheck");
  const email = form.watch("email");

  return (
    <div className="space-y-6">
      <Form {...form}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Export Format
            </CardTitle>
            <CardDescription>
              Choose your preferred output format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="exportFormat"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {EXPORT_FORMAT_OPTIONS.map((format) => (
                        <button
                          key={format.value}
                          type="button"
                          onClick={() => field.onChange(format.value)}
                          className={cn(
                            "flex flex-col items-center gap-3 p-4 rounded-md border-2 transition-all",
                            field.value === format.value
                              ? "border-primary bg-primary/5"
                              : "border-muted hover-elevate"
                          )}
                          data-testid={`button-format-${format.value}`}
                        >
                          <div
                            className={cn(
                              "p-3 rounded-full",
                              field.value === format.value
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            )}
                          >
                            {formatIcons[format.value]}
                          </div>
                          <span className="font-medium text-sm">{format.label}</span>
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Delivery
            </CardTitle>
            <CardDescription>
              Optionally send the formatted file to your email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      {...field}
                      data-testid="input-email"
                    />
                  </FormControl>
                  <FormDescription>
                    Leave empty to download directly without email delivery
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {enableAiCheck && aiCheckResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Quality Check Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {aiCheckResult.passed ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-medium text-green-700 dark:text-green-400">
                        All checks passed
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      <span className="font-medium text-amber-700 dark:text-amber-400">
                        Some issues found
                      </span>
                    </>
                  )}
                </div>

                {aiCheckResult.issues.length > 0 && (
                  <div className="space-y-2">
                    {aiCheckResult.issues.map((issue, index) => (
                      <div
                        key={index}
                        className={cn(
                          "flex items-start gap-2 p-3 rounded-md",
                          issue.type === "error"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        )}
                      >
                        {issue.type === "error" ? (
                          <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <p className="text-sm">{issue.message}</p>
                          {issue.location && (
                            <p className="text-xs opacity-70 mt-1">Location: {issue.location}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {aiCheckResult.suggestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Suggestions:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {aiCheckResult.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-6">
            <Button
              type="button"
              onClick={onExport}
              disabled={isExporting}
              className="w-full"
              size="lg"
              data-testid="button-export"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5 mr-2" />
                  Format & {email ? "Send to Email" : "Download"}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {exportResult && (
          <Card className={exportResult.success ? "border-green-500/50" : "border-destructive/50"}>
            <CardContent className="pt-6">
              {exportResult.success ? (
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Export Successful!</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {email
                        ? `Your formatted book has been sent to ${email}`
                        : "Your formatted book is ready to download"}
                    </p>
                  </div>
                  {(exportResult.downloadData || exportResult.downloadUrl) && (
                    <Button
                      onClick={() => {
                        if (exportResult.downloadData && exportResult.contentType && exportResult.filename) {
                          const byteCharacters = atob(exportResult.downloadData);
                          const byteNumbers = new Array(byteCharacters.length);
                          for (let i = 0; i < byteCharacters.length; i++) {
                            byteNumbers[i] = byteCharacters.charCodeAt(i);
                          }
                          const byteArray = new Uint8Array(byteNumbers);
                          const blob = new Blob([byteArray], { type: exportResult.contentType });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = exportResult.filename;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        } else if (exportResult.downloadUrl) {
                          window.location.href = exportResult.downloadUrl;
                        }
                      }}
                      data-testid="button-download-result"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {exportResult.filename}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                    <XCircle className="w-8 h-8 text-destructive" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Export Failed</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {exportResult.error || "An error occurred while processing your book"}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </Form>
    </div>
  );
}
