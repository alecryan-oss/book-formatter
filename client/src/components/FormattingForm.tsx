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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  TRIM_SIZE_OPTIONS,
  FONT_FAMILY_OPTIONS,
  TITLE_FONT_OPTIONS,
  LINE_SPACING_OPTIONS,
  MARGIN_OPTIONS,
  PAPER_TYPE_OPTIONS,
  BOOK_TYPE_OPTIONS,
  BOOK_TEMPLATES,
  TOC_STYLE_OPTIONS,
  CHAPTER_HEADING_STYLE_OPTIONS,
  HEADER_STYLE_OPTIONS,
  PAGE_NUMBER_STYLE_OPTIONS,
} from "@/lib/constants";
import type { BookFormattingOptions } from "@shared/schema";
import { BookOpen, Type, Layout, Sparkles, FileText, Palette } from "lucide-react";

interface FormattingFormProps {
  form: UseFormReturn<BookFormattingOptions>;
}

export function FormattingForm({ form }: FormattingFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("custom");

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = BOOK_TEMPLATES.find(t => t.id === templateId);
    if (template?.settings) {
      form.setValue("trimSize", template.settings.trimSize);
      form.setValue("fontFamily", template.settings.fontFamily);
      form.setValue("bodySize", template.settings.bodySize);
      form.setValue("lineSpacing", template.settings.lineSpacing);
      form.setValue("paragraphIndent", template.settings.paragraphIndent);
      form.setValue("justifyBody", template.settings.justifyBody);
      form.setValue("marginOption", template.settings.marginOption);
      if (template.settings.titleFont) {
        form.setValue("titleFont", template.settings.titleFont);
      }
      if (template.settings.chapterTitleSize) {
        form.setValue("chapterTitleSize", template.settings.chapterTitleSize);
      }
    }
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <div className="border rounded-md p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-md bg-primary/10">
              <Palette className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-medium">Quick Start Templates</p>
              <p className="text-xs text-muted-foreground">Choose a pre-configured template for your book genre</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {BOOK_TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateSelect(template.id)}
                className={`p-3 rounded-md border text-left transition-colors hover-elevate active-elevate-2 ${
                  selectedTemplate === template.id
                    ? "border-primary bg-primary/5"
                    : "border-border"
                }`}
                data-testid={`template-${template.id}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">{template.name}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
                {selectedTemplate === template.id && (
                  <Badge variant="secondary" className="mt-2" size="sm">Selected</Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        <Accordion type="multiple" defaultValue={["basic", "format", "typography"]} className="space-y-4">
          <AccordionItem value="basic" className="border rounded-md px-4">
            <AccordionTrigger className="py-4" data-testid="accordion-basic-info">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Book Information</p>
                  <p className="text-xs text-muted-foreground">Title, author, and copyright details</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter book title" {...field} data-testid="input-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subtitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subtitle</FormLabel>
                      <FormControl>
                        <Input placeholder="Optional subtitle" {...field} data-testid="input-subtitle" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author *</FormLabel>
                      <FormControl>
                        <Input placeholder="Author name" {...field} data-testid="input-author" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imprintPublisher"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Imprint/Publisher</FormLabel>
                      <FormControl>
                        <Input placeholder="Publisher name" {...field} data-testid="input-publisher" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="copyrightYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Copyright Year *</FormLabel>
                      <FormControl>
                        <Input placeholder={new Date().getFullYear().toString()} {...field} data-testid="input-copyright-year" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tocStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Table of Contents Style</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-toc-style">
                            <SelectValue placeholder="Select TOC style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TOC_STYLE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {TOC_STYLE_OPTIONS.find(o => o.value === field.value)?.description}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mt-6 space-y-6">
                <FormField
                  control={form.control}
                  name="dedication"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dedication</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Optional dedication text"
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-dedication"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="acknowledgments"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Acknowledgments</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Optional acknowledgments"
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-acknowledgments"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="format" className="border rounded-md px-4">
            <AccordionTrigger className="py-4" data-testid="accordion-format">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <Layout className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Format Settings</p>
                  <p className="text-xs text-muted-foreground">Trim size, margins, and book type</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="trimSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trim Size *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-trim-size">
                            <SelectValue placeholder="Select trim size" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TRIM_SIZE_OPTIONS.map((size) => (
                            <SelectItem key={size.value} value={size.value}>
                              {size.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>Standard Amazon KDP trim sizes</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="marginOption"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Margins</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-margins">
                            <SelectValue placeholder="Select margins" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {MARGIN_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>Auto-adjusts gutter based on page count</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bookType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Book Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-book-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BOOK_TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paperType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paper Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-paper-type">
                            <SelectValue placeholder="Select paper" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PAPER_TYPE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="chapterHeadingStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chapter Heading Style</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-chapter-heading-style">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CHAPTER_HEADING_STYLE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {CHAPTER_HEADING_STYLE_OPTIONS.find(o => o.value === field.value)?.description}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="headerStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Running Headers</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-header-style">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {HEADER_STYLE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {HEADER_STYLE_OPTIONS.find(o => o.value === field.value)?.description}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pageNumberStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Numbers</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-page-number-style">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PAGE_NUMBER_STYLE_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="useDropCaps"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Drop Caps</FormLabel>
                        <FormDescription>
                          Start each chapter with a large decorative first letter
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-drop-caps"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="includeCoverDesign"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Include Cover Design</FormLabel>
                        <FormDescription>
                          Generate a professional book cover
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-cover-design"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="typography" className="border rounded-md px-4">
            <AccordionTrigger className="py-4" data-testid="accordion-typography">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <Type className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Typography</p>
                  <p className="text-xs text-muted-foreground">Fonts, sizes, and spacing</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="fontFamily"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Body Font *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-font-family">
                            <SelectValue placeholder="Select font" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FONT_FAMILY_OPTIONS.map((font) => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="titleFont"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title Font</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-title-font">
                            <SelectValue placeholder="Select font" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TITLE_FONT_OPTIONS.map((font) => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bodySize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Body Font Size (pt)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={8}
                          max={24}
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-body-size"
                        />
                      </FormControl>
                      <FormDescription>Recommended: 10-12pt</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="chapterTitleSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chapter Title Size (pt)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={12}
                          max={48}
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-chapter-title-size"
                        />
                      </FormControl>
                      <FormDescription>Recommended: 18-24pt</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lineSpacing"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Line Spacing *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-line-spacing">
                            <SelectValue placeholder="Select spacing" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LINE_SPACING_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paragraphIndent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paragraph Indent (inches)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step={0.05}
                          min={0}
                          max={1}
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-paragraph-indent"
                        />
                      </FormControl>
                      <FormDescription>Standard: 0.25" - 0.5"</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="justifyBody"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Justify Body Text</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-justify">
                            <SelectValue placeholder="Select option" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="yes">Yes (Justified)</SelectItem>
                          <SelectItem value="no">No (Left-aligned)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="advanced" className="border rounded-md px-4">
            <AccordionTrigger className="py-4" data-testid="accordion-advanced">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">AI Quality Check</p>
                  <p className="text-xs text-muted-foreground">Optional AI-powered formatting review</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <FormField
                control={form.control}
                name="enableAiCheck"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Enable AI Quality Check</FormLabel>
                      <FormDescription>
                        AI will review your formatted document for issues like untitled sections, 
                        inconsistent formatting, and missing content. Uses Replit AI (billed to credits).
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-ai-check"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="enableAiContentFilter"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border p-4 mt-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">AI Content Filtering</FormLabel>
                      <FormDescription>
                        AI will clean your manuscript by removing duplicate paragraphs, placeholder text, 
                        and obvious AI artifacts. Uses Replit AI (billed to credits).
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-ai-content-filter"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </Form>
  );
}
