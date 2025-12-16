import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TRIM_SIZE_OPTIONS, FONT_FAMILY_OPTIONS, TITLE_FONT_OPTIONS } from "@/lib/constants";
import type { BookFormattingOptions, Chapter } from "@shared/schema";
import { getGutterMargin } from "@shared/schema";
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  FileText,
  List,
} from "lucide-react";

interface PreviewPanelProps {
  options: BookFormattingOptions;
  chapters: Chapter[];
  pageCount?: number;
}

export function PreviewPanel({ options, chapters, pageCount = 100 }: PreviewPanelProps) {
  const [zoom, setZoom] = useState(1);
  const [currentChapter, setCurrentChapter] = useState(0);

  const trimSize = TRIM_SIZE_OPTIONS.find((s) => s.value === options.trimSize);
  const bodyFont = FONT_FAMILY_OPTIONS.find((f) => f.value === options.fontFamily);
  const titleFont =
    options.titleFont === "same"
      ? bodyFont
      : TITLE_FONT_OPTIONS.find((f) => f.value === options.titleFont);

  const gutterMargin = getGutterMargin(pageCount);
  const pageWidth = (trimSize?.width || 5) * 72;
  const pageHeight = (trimSize?.height || 8) * 72;

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 2));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));

  const goToNextChapter = () => {
    if (currentChapter < chapters.length - 1) {
      setCurrentChapter((c) => c + 1);
    }
  };

  const goToPrevChapter = () => {
    if (currentChapter > 0) {
      setCurrentChapter((c) => c - 1);
    }
  };

  const currentChapterData = chapters[currentChapter];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0 pb-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Preview
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomOut}
              disabled={zoom <= 0.5}
              data-testid="button-zoom-out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Badge variant="secondary" size="sm">
              {Math.round(zoom * 100)}%
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={handleZoomIn}
              disabled={zoom >= 2}
              data-testid="button-zoom-in"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <Tabs defaultValue="page" className="h-full flex flex-col">
          <div className="px-6 pb-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="page" data-testid="tab-page-preview">
                <FileText className="w-4 h-4 mr-2" />
                Page View
              </TabsTrigger>
              <TabsTrigger value="toc" data-testid="tab-toc-preview">
                <List className="w-4 h-4 mr-2" />
                Chapters
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="page" className="flex-1 overflow-hidden m-0 px-6 pb-6">
            <div className="h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPrevChapter}
                  disabled={currentChapter === 0}
                  data-testid="button-prev-chapter"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  {currentChapterData?.title || "No chapters"}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextChapter}
                  disabled={currentChapter >= chapters.length - 1}
                  data-testid="button-next-chapter"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>

              <ScrollArea className="flex-1">
                <div className="flex justify-center p-4">
                  <div
                    className="bg-white dark:bg-gray-100 shadow-lg relative"
                    style={{
                      width: pageWidth * zoom,
                      minHeight: pageHeight * zoom,
                      padding: `${0.75 * 72 * zoom}px ${0.5 * 72 * zoom}px ${0.75 * 72 * zoom}px ${gutterMargin * 72 * zoom}px`,
                    }}
                  >
                    {currentChapterData ? (
                      <div className="text-black">
                        <h2
                          style={{
                            fontFamily: titleFont?.css || "Georgia, serif",
                            fontSize: `${options.chapterTitleSize * zoom}px`,
                            textAlign: "center",
                            marginBottom: `${24 * zoom}px`,
                            lineHeight: 1.2,
                          }}
                        >
                          {currentChapterData.title}
                        </h2>
                        <div
                          style={{
                            fontFamily: bodyFont?.css || "Georgia, serif",
                            fontSize: `${options.bodySize * zoom}px`,
                            lineHeight: options.lineSpacing,
                            textAlign: options.justifyBody === "yes" ? "justify" : "left",
                            textIndent: `${options.paragraphIndent * 72 * zoom}px`,
                          }}
                        >
                          {currentChapterData.body
                            .split("\n\n")
                            .slice(0, 5)
                            .map((paragraph, idx) => (
                              <p
                                key={idx}
                                style={{
                                  marginBottom: `${12 * zoom}px`,
                                  textIndent: idx === 0 ? 0 : `${options.paragraphIndent * 72 * zoom}px`,
                                }}
                              >
                                {paragraph.slice(0, 500)}
                                {paragraph.length > 500 && "..."}
                              </p>
                            ))}
                          {currentChapterData.body.split("\n\n").length > 5 && (
                            <p
                              className="text-center opacity-50"
                              style={{ fontSize: `${10 * zoom}px` }}
                            >
                              [Content continues...]
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        <div className="text-center">
                          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>Upload a file to see preview</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="toc" className="flex-1 overflow-hidden m-0 px-6 pb-6">
            <ScrollArea className="h-full">
              {chapters.length > 0 ? (
                <div className="space-y-1">
                  {chapters.map((chapter, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentChapter(index)}
                      className={cn(
                        "w-full text-left px-4 py-3 rounded-md transition-colors",
                        currentChapter === index
                          ? "bg-primary/10 text-primary"
                          : "hover-elevate"
                      )}
                      data-testid={`button-chapter-${index}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium truncate">{chapter.title}</span>
                        <Badge variant="outline" size="sm">
                          Ch. {index + 1}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {chapter.body.slice(0, 100)}...
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <List className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No chapters detected yet</p>
                    <p className="text-xs mt-1">Upload a file to see the table of contents</p>
                  </div>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
