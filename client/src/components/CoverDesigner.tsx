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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  TRIM_SIZE_OPTIONS,
  PAPER_TYPE_OPTIONS,
  COVER_FONT_OPTIONS,
  GRADIENT_TYPE_OPTIONS,
  GRADIENT_PRESETS,
  TEXT_POSITION_OPTIONS,
  COVER_LAYOUT_TEMPLATES,
} from "@/lib/constants";
import type { CoverDesignOptions } from "@shared/schema";
import { calculateSpineWidth, getBleedDimensions } from "@shared/schema";
import { ImageIcon, Sparkles, Type, Palette, Book, Minus, Layers, AlignVerticalJustifyCenter } from "lucide-react";

interface CoverDesignerProps {
  form: UseFormReturn<CoverDesignOptions>;
}

function getBackgroundStyle(values: CoverDesignOptions): React.CSSProperties {
  const { gradientType, primaryColor, gradientColor2, gradientColor3 } = values;
  const colors = [primaryColor, gradientColor2];
  if (gradientColor3) colors.push(gradientColor3);
  
  if (gradientType === "solid") {
    return { backgroundColor: primaryColor };
  }
  
  let gradientDirection = "";
  switch (gradientType) {
    case "linear-vertical":
      gradientDirection = "to bottom";
      break;
    case "linear-horizontal":
      gradientDirection = "to right";
      break;
    case "linear-diagonal":
      gradientDirection = "135deg";
      break;
    case "radial":
      return { background: `radial-gradient(circle at center, ${colors.join(", ")})` };
    case "radial-corner":
      return { background: `radial-gradient(circle at top left, ${colors.join(", ")})` };
    default:
      return { backgroundColor: primaryColor };
  }
  
  return { background: `linear-gradient(${gradientDirection}, ${colors.join(", ")})` };
}

function getTextPositionStyles(position: string): { titleArea: React.CSSProperties; authorArea: React.CSSProperties; containerJustify: string } {
  switch (position) {
    case "top":
      return {
        titleArea: {},
        authorArea: {},
        containerJustify: "justify-start pt-8"
      };
    case "bottom":
      return {
        titleArea: {},
        authorArea: {},
        containerJustify: "justify-end pb-8"
      };
    case "split":
      return {
        titleArea: {},
        authorArea: {},
        containerJustify: "justify-between py-8"
      };
    case "center":
    default:
      return {
        titleArea: {},
        authorArea: {},
        containerJustify: "justify-center"
      };
  }
}

export function CoverDesigner({ form }: CoverDesignerProps) {
  const watchedValues = form.watch();
  const trimSize = TRIM_SIZE_OPTIONS.find((s) => s.value === watchedValues.trimSize);
  const spineWidth = calculateSpineWidth(watchedValues.pageCount || 100, watchedValues.paperType);
  const bleedDimensions = getBleedDimensions(watchedValues.trimSize);

  const previewScale = 0.6;
  const coverHeight = (trimSize?.height || 8) * 72 * previewScale;
  const frontWidth = (trimSize?.width || 5) * 72 * previewScale;
  const spineDisplayWidth = Math.max(spineWidth * 72 * previewScale, 20);
  
  const backgroundStyle = getBackgroundStyle(watchedValues);
  const positionStyles = getTextPositionStyles(watchedValues.textPosition || "center");

  return (
    <div className="space-y-6">
      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="content" data-testid="tab-cover-content">
            <Type className="w-4 h-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="design" data-testid="tab-cover-design">
            <Palette className="w-4 h-4 mr-2" />
            Design
          </TabsTrigger>
          <TabsTrigger value="preview" data-testid="tab-cover-preview">
            <Book className="w-4 h-4 mr-2" />
            Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-6 mt-6">
          <Form {...form}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Book className="w-4 h-4 text-primary" />
                  </div>
                  Front Cover
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="frontTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Book title" {...field} data-testid="input-cover-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="frontSubtitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subtitle</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional subtitle" {...field} data-testid="input-cover-subtitle" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="frontAuthor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author *</FormLabel>
                      <FormControl>
                        <Input placeholder="Author name" {...field} data-testid="input-cover-author" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Minus className="w-4 h-4 text-primary" />
                  </div>
                  Spine
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="spineTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Spine Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Same as front title" {...field} data-testid="input-spine-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="spineAuthor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Spine Author</FormLabel>
                        <FormControl>
                          <Input placeholder="Same as front author" {...field} data-testid="input-spine-author" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="secondary" size="sm">
                    Spine Width: {spineWidth.toFixed(3)}"
                  </Badge>
                  <span>Based on {watchedValues.pageCount} pages</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Book className="w-4 h-4 text-primary rotate-180" />
                  </div>
                  Back Cover
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="backBlurb"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Book Blurb</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Write a compelling description of your book..."
                          className="min-h-[120px]"
                          {...field}
                          data-testid="input-back-blurb"
                        />
                      </FormControl>
                      <FormDescription>This appears on the back cover</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="backAuthorBio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author Bio</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief author biography..."
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-author-bio"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isbn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ISBN</FormLabel>
                      <FormControl>
                        <Input placeholder="978-0-000000-00-0" {...field} data-testid="input-isbn" />
                      </FormControl>
                      <FormDescription>Barcode will be generated automatically</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </Form>
        </TabsContent>

        <TabsContent value="design" className="space-y-6 mt-6">
          <Form {...form}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Layers className="w-4 h-4 text-primary" />
                  </div>
                  Dimensions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="trimSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trim Size *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cover-trim-size">
                              <SelectValue placeholder="Select size" />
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pageCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Page Count *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={24}
                            max={828}
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-page-count"
                          />
                        </FormControl>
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
                            <SelectTrigger data-testid="select-cover-paper-type">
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
                </div>
                <div className="mt-4 p-3 bg-muted/50 rounded-md">
                  <p className="text-sm text-muted-foreground">
                    Full cover size with bleed: {bleedDimensions.width.toFixed(3)}" × {bleedDimensions.height.toFixed(3)}"
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Layers className="w-4 h-4 text-primary" />
                  </div>
                  Cover Layout
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="coverLayout"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Layout Template</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {COVER_LAYOUT_TEMPLATES.map((layout) => (
                          <div
                            key={layout.value}
                            onClick={() => field.onChange(layout.value)}
                            className={`p-3 rounded-md border cursor-pointer transition-colors hover-elevate ${
                              field.value === layout.value
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                            data-testid={`layout-${layout.value}`}
                          >
                            <p className="text-sm font-medium">{layout.label}</p>
                            <p className="text-xs text-muted-foreground mt-1">{layout.description}</p>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="textPosition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Text Position</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-text-position">
                            <SelectValue placeholder="Select position" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TEXT_POSITION_OPTIONS.map((pos) => (
                            <SelectItem key={pos.value} value={pos.value}>
                              {pos.label} - {pos.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Type className="w-4 h-4 text-primary" />
                  </div>
                  Typography
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="titleFontFamily"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title Font</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cover-title-font">
                              <SelectValue placeholder="Select font" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {COVER_FONT_OPTIONS.map((font) => (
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
                    name="subtitleFontFamily"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subtitle Font</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cover-subtitle-font">
                              <SelectValue placeholder="Select font" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {COVER_FONT_OPTIONS.map((font) => (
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
                    name="authorFontFamily"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Author Font</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cover-author-font">
                              <SelectValue placeholder="Select font" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {COVER_FONT_OPTIONS.map((font) => (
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
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Palette className="w-4 h-4 text-primary" />
                  </div>
                  Colors & Background
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="gradientPreset"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Color Preset</FormLabel>
                      <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                        {GRADIENT_PRESETS.map((preset) => (
                          <div
                            key={preset.value}
                            onClick={() => {
                              field.onChange(preset.value);
                              if (preset.colors.length >= 1) {
                                form.setValue("primaryColor", preset.colors[0]);
                              }
                              if (preset.colors.length >= 2) {
                                form.setValue("gradientColor2", preset.colors[1]);
                              }
                              if (preset.colors.length >= 3) {
                                form.setValue("gradientColor3", preset.colors[2]);
                              }
                            }}
                            className={`h-12 rounded-md border cursor-pointer transition-all hover-elevate ${
                              field.value === preset.value
                                ? "ring-2 ring-primary ring-offset-2"
                                : ""
                            }`}
                            style={{
                              background: preset.colors.length >= 2
                                ? `linear-gradient(135deg, ${preset.colors.join(", ")})`
                                : preset.colors[0] || "#1a365d"
                            }}
                            title={preset.label}
                            data-testid={`preset-${preset.value}`}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Separator />
                <FormField
                  control={form.control}
                  name="gradientType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Background Style</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-gradient-type">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {GRADIENT_TYPE_OPTIONS.map((opt) => (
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="primaryColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Color</FormLabel>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Input type="color" className="w-12 h-9 p-1" {...field} data-testid="input-primary-color" />
                          </FormControl>
                          <Input value={field.value} onChange={field.onChange} className="flex-1" />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {watchedValues.gradientType !== "solid" && (
                    <>
                      <FormField
                        control={form.control}
                        name="gradientColor2"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gradient Color 2</FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <Input type="color" className="w-12 h-9 p-1" {...field} data-testid="input-gradient-color2" />
                              </FormControl>
                              <Input value={field.value} onChange={field.onChange} className="flex-1" />
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="gradientColor3"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gradient Color 3 (Optional)</FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <Input type="color" className="w-12 h-9 p-1" {...field} value={field.value || "#000000"} data-testid="input-gradient-color3" />
                              </FormControl>
                              <Input value={field.value || ""} onChange={field.onChange} placeholder="Optional" className="flex-1" />
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                </div>
                <FormField
                  control={form.control}
                  name="secondaryColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Text Color</FormLabel>
                      <div className="flex items-center gap-2">
                        <FormControl>
                          <Input type="color" className="w-12 h-9 p-1" {...field} data-testid="input-secondary-color" />
                        </FormControl>
                        <Input value={field.value} onChange={field.onChange} className="flex-1" />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  AI Background Generation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="generateBackground"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-md border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Generate AI Background</FormLabel>
                        <FormDescription>
                          Create a unique background image using AI. Uses Replit AI (billed to credits).
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-generate-background"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                {watchedValues.generateBackground && (
                  <FormField
                    control={form.control}
                    name="backgroundPrompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Background Prompt</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the background image you want... (e.g., 'Abstract dark blue gradient with subtle golden particles, elegant and mysterious atmosphere')"
                            className="min-h-[100px]"
                            {...field}
                            data-testid="input-background-prompt"
                          />
                        </FormControl>
                        <FormDescription>
                          Be descriptive for best results. The AI will generate a seamless cover background.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </CardContent>
            </Card>
          </Form>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cover Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center py-8">
                <div
                  className="flex shadow-xl"
                  style={{ height: coverHeight }}
                >
                  <div
                    className={`flex flex-col items-center p-4 border-r border-white/20 ${positionStyles.containerJustify}`}
                    style={{
                      width: frontWidth,
                      ...backgroundStyle,
                      color: watchedValues.secondaryColor,
                    }}
                  >
                    {watchedValues.textPosition === "split" ? (
                      <>
                        <div className="text-center space-y-2">
                          <h3 className="text-lg font-bold leading-tight">
                            {watchedValues.frontTitle || "Book Title"}
                          </h3>
                          {watchedValues.frontSubtitle && (
                            <p className="text-xs opacity-80">{watchedValues.frontSubtitle}</p>
                          )}
                        </div>
                        <p className="text-xs font-medium">
                          {watchedValues.frontAuthor || "Author Name"}
                        </p>
                      </>
                    ) : (
                      <div className="text-center space-y-3">
                        <h3 className="text-lg font-bold leading-tight">
                          {watchedValues.frontTitle || "Book Title"}
                        </h3>
                        {watchedValues.frontSubtitle && (
                          <p className="text-xs opacity-80">{watchedValues.frontSubtitle}</p>
                        )}
                        <p className="text-xs font-medium">
                          {watchedValues.frontAuthor || "Author Name"}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div
                    className="flex items-center justify-center border-x border-white/20"
                    style={{
                      width: spineDisplayWidth,
                      ...backgroundStyle,
                      color: watchedValues.secondaryColor,
                      writingMode: "vertical-rl",
                      textOrientation: "mixed",
                    }}
                  >
                    <span className="text-[10px] font-medium truncate px-1">
                      {watchedValues.spineTitle || watchedValues.frontTitle || "Title"} - {watchedValues.spineAuthor || watchedValues.frontAuthor || "Author"}
                    </span>
                  </div>
                  
                  <div
                    className="flex flex-col justify-between p-4"
                    style={{
                      width: frontWidth,
                      ...backgroundStyle,
                      color: watchedValues.secondaryColor,
                    }}
                  >
                    <div className="text-[8px] leading-relaxed opacity-90 line-clamp-6">
                      {watchedValues.backBlurb || "Your book description will appear here..."}
                    </div>
                    <div className="space-y-2">
                      {watchedValues.backAuthorBio && (
                        <p className="text-[7px] opacity-70 line-clamp-2">{watchedValues.backAuthorBio}</p>
                      )}
                      <div className="w-12 h-8 bg-white/90 rounded flex items-center justify-center">
                        <span className="text-[6px] text-black">BARCODE</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 bg-muted/50 rounded-md">
                <p className="text-sm text-muted-foreground text-center">
                  Layout: <span className="font-medium">{COVER_LAYOUT_TEMPLATES.find(l => l.value === watchedValues.coverLayout)?.label || "Classic"}</span>
                  {" | "}
                  Position: <span className="font-medium">{TEXT_POSITION_OPTIONS.find(p => p.value === watchedValues.textPosition)?.label || "Center"}</span>
                  {" | "}
                  Style: <span className="font-medium">{GRADIENT_TYPE_OPTIONS.find(g => g.value === watchedValues.gradientType)?.label || "Solid"}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
