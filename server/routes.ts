import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import mammoth from "mammoth";
import OpenAI from "openai";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak, Header, Footer, PageNumber, NumberFormat } from "docx";
import nodemailer from "nodemailer";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import {
  bookFormattingSchema,
  coverDesignSchema,
  type BookFormattingOptions,
  type CoverDesignOptions,
  type Chapter,
  type FormattingResult,
  type AiCheckResult,
  type CoverGenerationResult,
  getGutterMargin,
  trimSizeOptions,
  fontFamilyOptions,
} from "@shared/schema";
import { registerHRRoutes } from "./hr-routes";

let pdfParse: any;
async function loadPdfParse() {
  if (!pdfParse) {
    const module = await import("pdf-parse");
    pdfParse = module.default || module;
  }
  return pdfParse;
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.OPENAI_API_KEY ? undefined : process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const PDFBOLT_API_KEY = process.env.PDFBOLT_API_KEY || "a6478ae0-a099-48c4-8e58-6bfe2b25345b";

const objectStorageService = new ObjectStorageService();

interface BookSection {
  type: "title" | "copyright" | "dedication" | "toc" | "prologue" | "chapter" | "epilogue" | "about_author" | "acknowledgments" | "other";
  title: string;
  body: string;
  chapterNumber?: number;
}

interface ParsedDocument {
  chapters: Chapter[];
  sections: BookSection[];
  rawText: string;
  suggestedTitle?: string;
  suggestedAuthor?: string;
  estimatedPageCount: number;
}

// Helper function to properly split text into paragraphs
function splitIntoParagraphs(text: string): string[] {
  if (!text) return [];

  // Normalize line endings
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Split on double newlines first (explicit paragraph breaks)
  let paragraphs = text.split('\n\n');

  const result: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) continue;

    // Split lines within paragraph
    const lines = para.split('\n').map(l => l.trim()).filter(l => l);

    if (lines.length === 1) {
      // Single line paragraph - keep as is
      result.push(lines[0]);
    } else {
      // Multiple lines - check if they're separate sentences
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // If line ends with sentence punctuation, treat as separate paragraph
        if (/[.!?]["']?\s*$/.test(line) || i === lines.length - 1) {
          result.push(line);
        } else {
          // Join with next line (incomplete sentence)
          if (i < lines.length - 1) {
            lines[i + 1] = line + ' ' + lines[i + 1];
          } else {
            result.push(line);
          }
        }
      }
    }
  }

  return result.filter(p => p.trim().length > 0);
}

interface ChapterTitleInfo {
  label: string;
  heading: string;
  showChapterLabel: boolean;
  chapterNumber: number | null;
  isSpecialSection: boolean;
}

// Parse chapter titles to detect special sections and chapter numbers
function parseChapterTitle(rawTitle: string, index: number): ChapterTitleInfo {
  const original = String(rawTitle || '').trim() || `Chapter ${index + 1}`;
  const chapterMatch = original.match(/^\s*chapter\s+(\d+)\s*[-–—:]*\s*(.*)$/i);

  if (chapterMatch) {
    const num = parseInt(chapterMatch[1], 10);
    const heading = (chapterMatch[2] || '').trim() || `Chapter ${num}`;
    return {
      label: `CHAPTER ${num}`,
      heading,
      showChapterLabel: true,
      chapterNumber: num,
      isSpecialSection: false,
    };
  }

  // Check for special sections (Prologue, Epilogue, etc.)
  const isSpecial = /^(prologue|epilogue|acknowledgments?|dedication|about\s+the\s+author)/i.test(original);

  return {
    label: '',
    heading: original,
    showChapterLabel: false,
    chapterNumber: null,
    isSpecialSection: isSpecial,
  };
}

// Generate chapter header HTML based on selected style
function generateChapterHeaderHtml(
  titleInfo: ChapterTitleInfo,
  options: BookFormattingOptions,
  esc: (s: string) => string
): string {
  const style = options.chapterHeadingStyle || 'elegant';

  switch (style) {
    case 'simple':
      return `<div class="chapter-header simple"><h1 class="chapter-title">${esc(titleInfo.heading)}</h1></div>`;

    case 'numbered':
      const numberedTitle = titleInfo.showChapterLabel ? `Chapter ${titleInfo.chapterNumber}: ${esc(titleInfo.heading)}` : esc(titleInfo.heading);
      return `<div class="chapter-header numbered"><h1 class="chapter-title">${numberedTitle}</h1></div>`;

    case 'modern':
      return `<div class="chapter-header modern">${titleInfo.showChapterLabel ? `<div class="chapter-label">CHAPTER ${titleInfo.chapterNumber}</div>` : ''}<h1 class="chapter-title">${esc(titleInfo.heading)}</h1><hr class="chapter-rule" /></div>`;

    case 'classic':
      return `<div class="chapter-header classic">${titleInfo.showChapterLabel ? `<div class="chapter-number">${titleInfo.chapterNumber}</div>` : ''}<div class="ornament">✦</div><h1 class="chapter-title">${esc(titleInfo.heading)}</h1></div>`;

    case 'elegant':
    default:
      return `<div class="chapter-header elegant">${titleInfo.showChapterLabel ? `<div class="chapter-label">C H A P T E R  ${titleInfo.chapterNumber}</div>` : ''}<h1 class="chapter-title">${esc(titleInfo.heading)}</h1><hr class="chapter-rule" /></div>`;
  }
}

// Get CSS for chapter heading styles
function getChapterHeadingStylesCSS(options: BookFormattingOptions): string {
  const chapterTitleSize = Math.max(options.chapterTitleSize, 20);

  return `
.chapter-header { text-align: center; }
h1.chapter-title { font-weight: 800; font-size: ${chapterTitleSize}pt; margin: 0; }

.chapter-header.simple { margin-top: 15%; margin-bottom: 40pt; }
.chapter-header.simple .chapter-title { font-weight: 700; }

.chapter-header.numbered { text-align: left; margin-top: 10%; margin-bottom: 30pt; }

.chapter-header.modern { margin-top: 10%; margin-bottom: 30pt; }
.chapter-header.modern .chapter-label { font-size: 10pt; letter-spacing: 0.2em; font-weight: 600; margin-bottom: 12pt; text-transform: uppercase; }
.chapter-header.modern .chapter-title { margin: 8pt 0; }
.chapter-header.modern .chapter-rule { width: 30%; border: 0; border-top: 1px solid #000; margin: 12pt auto 0 auto; }

.chapter-header.classic { margin-top: 12%; margin-bottom: 35pt; }
.chapter-header.classic .chapter-number { font-size: 48pt; font-weight: 300; margin-bottom: 8pt; }
.chapter-header.classic .ornament { font-size: 18pt; margin: 10pt 0; }
.chapter-header.classic .chapter-title { font-style: italic; font-weight: 600; }

.chapter-header.elegant { margin-top: 10%; margin-bottom: 30pt; }
.chapter-header.elegant .chapter-label { font-size: 11pt; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 8pt; }
.chapter-header.elegant .chapter-rule { width: 40%; border: 0; border-top: 1px solid #000; margin: 10pt auto 0 auto; }
`;
}

// Get page number CSS based on settings
function getPageNumberCSS(options: BookFormattingOptions, fontFamily: string): string {
  // eBooks don't need page numbers
  if (options.bookType === 'ebook') return '';

  const pageNumberStyle = options.pageNumberStyle || 'bottom-center';

  switch (pageNumberStyle) {
    case 'bottom-outside':
      return `@page:left { @bottom-left { content: counter(page); font-family: "${fontFamily}"; font-size: 10pt; } }
@page:right { @bottom-right { content: counter(page); font-family: "${fontFamily}"; font-size: 10pt; } }`;

    case 'top-outside':
      return `@page:left { @top-left { content: counter(page); font-family: "${fontFamily}"; font-size: 10pt; } }
@page:right { @top-right { content: counter(page); font-family: "${fontFamily}"; font-size: 10pt; } }`;

    case 'bottom-center':
    default:
      return `@page { @bottom-center { content: counter(page); font-family: "${fontFamily}"; font-size: 10pt; } }`;
  }
}

// Get running headers CSS
function getRunningHeadersCSS(options: BookFormattingOptions, fontFamily: string): string {
  // eBooks don't need running headers
  if (options.bookType === 'ebook') return '';

  const headerStyle = options.headerStyle || 'none';
  const escTitle = options.title.replace(/"/g, '\\"');
  const escAuthor = options.author.replace(/"/g, '\\"');

  switch (headerStyle) {
    case 'alternating':
      return `@page:left { @top-left { content: "${escAuthor}"; font-family: "${fontFamily}"; font-size: 10pt; color: #444; } }
@page:right { @top-right { content: "${escTitle}"; font-family: "${fontFamily}"; font-size: 10pt; color: #444; } }`;

    case 'book-title':
      return `@page { @top-center { content: "${escTitle}"; font-family: "${fontFamily}"; font-size: 10pt; color: #444; } }`;

    case 'chapter-title':
      return `@page { @top-center { content: string(chapter-title); font-family: "${fontFamily}"; font-size: 10pt; color: #444; } }
h1.chapter-title { string-set: chapter-title content(); }`;

    case 'none':
    default:
      return '';
  }
}

function cleanTitle(title: string): string {
  return title
    .replace(/\*\*/g, '')
    .replace(/^\s*[-–—:]+\s*/, '')
    .replace(/\s*[-–—:]+\s*$/, '')
    .replace(/^#+\s*/, '')
    .replace(/_+/g, ' ')
    .trim();
}

async function parseDocx(buffer: Buffer): Promise<ParsedDocument> {
  const result = await mammoth.extractRawText({ buffer });
  return parseTextContentWithAI(result.value);
}

async function parsePdf(buffer: Buffer): Promise<ParsedDocument> {
  const parser = await loadPdfParse();
  const data = await parser(buffer);
  return parseTextContentWithAI(data.text);
}

function parseTxt(buffer: Buffer): ParsedDocument {
  const text = buffer.toString('utf-8');
  return parseTextContentBasic(text);
}

async function parseTextContentWithAI(text: string): Promise<ParsedDocument> {
  try {
    const truncatedText = text.slice(0, 50000);

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a professional book structure analyzer. Analyze the provided manuscript text and identify ALL sections of the book in order. 

For each section, determine its type:
- "title": Title page with book title and author
- "copyright": Copyright page
- "dedication": Dedication section
- "toc": Table of contents
- "prologue": Prologue section
- "chapter": Regular numbered chapter (extract the chapter number)
- "epilogue": Epilogue section  
- "about_author": About the author section
- "acknowledgments": Acknowledgments section
- "other": Any other section (specify in title)

IMPORTANT RULES:
1. Do NOT create fake sections - only identify what actually exists in the text
2. Extract the EXACT title as it appears (but clean up markdown ** or ## artifacts)
3. For chapters like "Chapter 1 - The Weight of Stones", extract chapterNumber: 1 and clean title: "The Weight of Stones"
4. Include ALL content for each section in the body field
5. Preserve the original order of sections
6. Do NOT skip any content - every paragraph must belong to a section

Return a JSON object with:
{
  "sections": [
    {
      "type": "prologue" | "chapter" | "epilogue" | etc,
      "title": "cleaned section title",
      "body": "full section content",
      "chapterNumber": number or null
    }
  ],
  "suggestedTitle": "detected book title",
  "suggestedAuthor": "detected author name"
}`
        },
        {
          role: "user",
          content: `Analyze this manuscript and extract all sections:\n\n${truncatedText}`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 16000,
    });

    const result = JSON.parse(response.choices[0]?.message?.content || '{}');
    const sections: BookSection[] = (result.sections || []).map((s: any) => ({
      type: s.type || "chapter",
      title: cleanTitle(s.title || ""),
      body: s.body || "",
      chapterNumber: s.chapterNumber || undefined,
    }));

    const chapters: Chapter[] = sections
      .filter(s => ["prologue", "chapter", "epilogue", "about_author", "acknowledgments", "dedication"].includes(s.type))
      .map((s, index) => ({
        title: s.title,
        body: s.body,
        index,
        sectionType: s.type,
        chapterNumber: s.chapterNumber,
      }));

    const wordCount = text.split(/\s+/).length;
    const estimatedPageCount = Math.max(24, Math.ceil(wordCount / 250));

    return {
      chapters: chapters.length > 0 ? chapters : parseTextContentBasic(text).chapters,
      sections,
      rawText: text,
      suggestedTitle: result.suggestedTitle,
      suggestedAuthor: result.suggestedAuthor,
      estimatedPageCount,
    };
  } catch (error) {
    console.error("AI parsing error, falling back to basic:", error);
    return parseTextContentBasic(text);
  }
}

function parseTextContentBasic(text: string): ParsedDocument {
  const lines = text.split('\n').filter(line => line.trim());
  const chapters: Chapter[] = [];
  const sections: BookSection[] = [];
  let currentSection: { title: string; body: string[]; type: string; chapterNumber?: number } | null = null;

  const sectionPatterns = [
    { pattern: /^prologue\b/i, type: "prologue" },
    { pattern: /^epilogue\b/i, type: "epilogue" },
    { pattern: /^dedication\b/i, type: "dedication" },
    { pattern: /^acknowledgments?\b/i, type: "acknowledgments" },
    { pattern: /^about\s+the\s+author\b/i, type: "about_author" },
    { pattern: /^table\s+of\s+contents\b/i, type: "toc" },
    { pattern: /^contents?\b$/i, type: "toc" },
    { pattern: /^chapter\s+(\d+|[ivxlcdm]+)\s*[-–—:]*\s*(.*)/i, type: "chapter" },
    { pattern: /^part\s+(\d+|[ivxlcdm]+)/i, type: "chapter" },
  ];

  let suggestedTitle: string | undefined;
  let suggestedAuthor: string | undefined;

  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i].trim();
    if (line.length > 5 && line.length < 100 && !suggestedTitle) {
      const isSection = sectionPatterns.some(p => p.pattern.test(line));
      if (!isSection) {
        suggestedTitle = cleanTitle(line);
      }
    }
    if (line.toLowerCase().startsWith('by ') && !suggestedAuthor) {
      suggestedAuthor = line.slice(3).trim();
    }
  }

  for (const line of lines) {
    const trimmedLine = line.trim();
    let matched = false;

    for (const { pattern, type } of sectionPatterns) {
      const match = trimmedLine.match(pattern);
      if (match) {
        if (currentSection && currentSection.body.length > 0) {
          sections.push({
            type: currentSection.type as BookSection["type"],
            title: cleanTitle(currentSection.title),
            body: currentSection.body.join('\n'),
            chapterNumber: currentSection.chapterNumber,
          });
          chapters.push({
            title: cleanTitle(currentSection.title),
            body: currentSection.body.join('\n'),
            index: chapters.length,
          });
        }

        let title = trimmedLine;
        let chapterNumber: number | undefined;

        if (type === "chapter") {
          const chapterMatch = trimmedLine.match(/^chapter\s+(\d+)\s*[-–—:]*\s*(.*)/i);
          if (chapterMatch) {
            chapterNumber = parseInt(chapterMatch[1]);
            title = chapterMatch[2] || `Chapter ${chapterNumber}`;
          }
        }

        currentSection = {
          title: cleanTitle(title),
          body: [],
          type,
          chapterNumber,
        };
        matched = true;
        break;
      }
    }

    if (!matched && currentSection) {
      currentSection.body.push(trimmedLine);
    } else if (!matched && !currentSection && trimmedLine) {
      currentSection = {
        title: cleanTitle(trimmedLine),
        body: [],
        type: "chapter",
      };
    }
  }

  if (currentSection && currentSection.body.length > 0) {
    sections.push({
      type: currentSection.type as BookSection["type"],
      title: cleanTitle(currentSection.title),
      body: currentSection.body.join('\n'),
      chapterNumber: currentSection.chapterNumber,
    });
    chapters.push({
      title: cleanTitle(currentSection.title),
      body: currentSection.body.join('\n'),
      index: chapters.length,
    });
  }

  if (chapters.length === 0) {
    chapters.push({
      title: 'Chapter 1',
      body: text,
      index: 0,
    });
  }

  const wordCount = text.split(/\s+/).length;
  const estimatedPageCount = Math.max(24, Math.ceil(wordCount / 250));

  return {
    chapters,
    sections,
    rawText: text,
    suggestedTitle,
    suggestedAuthor,
    estimatedPageCount,
  };
}

async function runAiQualityCheck(chapters: Chapter[], options: BookFormattingOptions): Promise<AiCheckResult> {
  try {
    const sampleText = chapters.slice(0, 3).map(c => `${c.title}\n${c.body.slice(0, 500)}`).join('\n\n---\n\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a professional book editor. Analyze the provided book content for formatting issues and quality problems. Return a JSON object with:
- passed: boolean (true if no major issues)
- issues: array of {type: "warning"|"error", message: string, location?: string}
- suggestions: array of improvement suggestions as strings

Focus on: chapter title consistency, untitled sections, formatting inconsistencies, potential typos in chapter titles, missing front/back matter.`
        },
        {
          role: "user",
          content: `Book title: "${options.title}" by ${options.author}
Number of chapters: ${chapters.length}

Sample content:
${sampleText}`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0]?.message?.content || '{}');
    return {
      passed: result.passed ?? true,
      issues: result.issues || [],
      suggestions: result.suggestions || [],
    };
  } catch (error) {
    console.error("AI quality check error:", error);
    return {
      passed: true,
      issues: [],
      suggestions: ["AI quality check was unavailable"],
    };
  }
}

async function runAiContentFilter(chapters: Chapter[]): Promise<Chapter[]> {
  try {
    const filteredChapters: Chapter[] = [];

    for (const chapter of chapters) {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional manuscript editor. Analyze the provided chapter content and clean it by:
1. Removing any duplicate paragraphs or repeated content
2. Removing placeholder text like "Lorem ipsum" or "[INSERT TEXT HERE]"
3. Removing obvious AI artifacts like repeated phrases or nonsensical text
4. Removing excessive whitespace between paragraphs
5. Keeping all meaningful content intact

Return a JSON object with:
- cleanedBody: the cleaned chapter body text
- removedCount: number of problematic sections removed
- changes: array of brief descriptions of what was removed`
          },
          {
            role: "user",
            content: `Chapter: "${chapter.title}"\n\nContent:\n${chapter.body.slice(0, 15000)}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 4000,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || '{}');
      filteredChapters.push({
        ...chapter,
        body: result.cleanedBody || chapter.body,
      });
    }

    return filteredChapters;
  } catch (error) {
    console.error("AI content filter error:", error);
    return chapters;
  }
}

async function generateCoverBackground(prompt: string): Promise<string | null> {
  try {
    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt: `Professional book cover background: ${prompt}. High resolution, suitable for print, no text or typography, artistic and elegant.`,
      n: 1,
      size: "1024x1024",
    });

    return response.data?.[0]?.b64_json ? `data:image/png;base64,${response.data[0].b64_json}` : null;
  } catch (error) {
    console.error("Cover generation error:", error);
    return null;
  }
}

function getSectionType(chapter: any): string {
  return chapter.sectionType || "chapter";
}

function shouldShowChapterLabel(chapter: any): boolean {
  const type = getSectionType(chapter);
  return type === "chapter" && chapter.chapterNumber != null;
}

function generateHtmlForPdfBolt(chapters: Chapter[], options: BookFormattingOptions): string {
  const fontFamily = fontFamilyOptions.find(f => f.value === options.fontFamily)?.css || 'Georgia, serif';
  const fontName = fontFamilyOptions.find(f => f.value === options.fontFamily)?.label || 'Georgia';

  const esc = (s: string) => String(s ?? '').replace(/[<>]/g, m => ({'<':'&lt;','>':'&gt;'}[m] || m));
  const inch = (n: number) => `${Number(n).toFixed(3)}in`;

  const trimSize = trimSizeOptions.find(t => t.value === options.trimSize);
  const pageW = trimSize?.width || 6;
  const pageH = trimSize?.height || 9;

  const fontImportCSS = fontName !== 'Times New Roman'
    ? `@import url('https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:ital,wght@0,400;0,700;1,400;1,700&display=swap');`
    : '';

  const generateChapterHtml = (chapter: Chapter, index: number): string => {
    const titleInfo = parseChapterTitle(chapter.title, index);
    const id = `ch-${index + 1}`;

    const paragraphs = splitIntoParagraphs(chapter.body);
    const bodyHtml = paragraphs.map((p, i) => {
      const text = p.trim();
      // Apply drop caps only to regular chapters (not special sections) when enabled
      if (options.useDropCaps && i === 0 && text.length > 1 && !titleInfo.isSpecialSection && titleInfo.showChapterLabel) {
        const firstLetter = text.charAt(0).toUpperCase();
        const rest = text.slice(1);
        return `<p class="first-para"><span class="drop-cap">${esc(firstLetter)}</span>${esc(rest)}</p>`;
      }
      return `<p${i === 0 ? ' class="first-para"' : ''}>${esc(text)}</p>`;
    }).join('\n');

    const headerHtml = generateChapterHeaderHtml(titleInfo, options, esc);

    return `
  <section class="chapter" id="${id}">
    ${headerHtml}
    <div class="chapter-body">${bodyHtml}</div>
  </section>`;
  };

  const generateToc = (): string => {
    if (!options.tocStyle || options.tocStyle === "none") return '';

    const items = chapters.map((c, i) => {
      const titleInfo = parseChapterTitle(c.title, i);
      const id = `ch-${i + 1}`;
      return `<li><a href="#${id}"><span class="t">${esc(titleInfo.heading)}</span></a></li>`;
    }).join('\n');

    return `
  <div class="toc">
    <h2>Table of Contents</h2>
    <ol>${items}</ol>
  </div>`;
  };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(options.title)}</title>
  <script src="https://unpkg.com/pagedjs/dist/paged.polyfill.js"></script>
  <script>
    class RenderHandler extends Paged.Handler {
      constructor(chunker, polisher, caller) {
        super(chunker, polisher, caller);
      }
      afterPreview(pages) {
        window.pagedRendered = true;
      }
    }
    window.pagedRendered = false;
    Paged.registerHandlers(RenderHandler);
  </script>
  <style>
    ${fontImportCSS}

    @page {
      size: ${inch(pageW)} ${inch(pageH)};
      margin-top: 1in;
      margin-bottom: 1in;
      margin-left: 0.75in;
      margin-right: 0.5in;
    }

    ${getPageNumberCSS(options, fontName)}
    ${getRunningHeadersCSS(options, fontName)}

    @page:blank {
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-center { content: none; }
    }

    @page title {
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-center { content: none; }
    }

    @page plain {
      @top-left { content: none; }
      @top-right { content: none; }
      @bottom-center { content: none; }
    }

    @page chapter:first {
      @top-left { content: none; }
      @top-right { content: none; }
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }

    body {
      font-family: "${fontName}", serif;
      font-size: ${options.bodySize}pt;
      line-height: ${options.lineSpacing};
      color: #000;
    }

    .title-page {
      page: title;
      break-after: page;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      min-height: calc(${inch(pageH)} - 2in);
      text-align: center;
    }

    h1.book-title { font-size: 32pt; font-weight: 800; margin: 0 0 12pt 0; }
    h2.book-subtitle { font-size: 18pt; font-weight: 600; margin: 0 0 14pt 0; }
    h3.book-author { font-size: 16pt; font-weight: 600; margin: 6pt 0 0 0; }

    .copy {
      page: plain;
      break-before: page;
    }
    .copy h2 { text-align: center; font-size: 14pt; margin: 0 0 10pt 0; }
    .copy .block { max-width: 75%; margin: 0 auto; font-size: ${Math.max(options.bodySize - 1, 10)}pt; color: #222; }
    .copy .block div { margin: 4pt 0; }

    .dedication {
      page: plain;
      break-before: right;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      min-height: calc(${inch(pageH)} - 2in);
    }
    .dedication .text { font-style: italic; font-size: ${Math.max(options.bodySize + 1, 13)}pt; }

    .toc {
      page: plain;
      break-before: right;
    }
    .toc h2 { text-align: center; font-size: 16pt; margin: 0 0 10pt 0; }
    .toc ol { list-style: none; padding: 0; margin: 0; }
    .toc li { margin: 6pt 0; padding-bottom: 2pt; }
    .toc a { text-decoration: none; color: inherit; display: flex; }
    .toc a::after { content: target-counter(attr(href), page); order: 2; }
    .toc a::before { content: ""; border-bottom: 2px dotted #333; flex-grow: 1; order: 1; margin: 0 5px; position: relative; bottom: 5px; }
    .toc .t { order: 0; }

    section.chapter {
      page: chapter;
      break-before: right;
    }

    ${getChapterHeadingStylesCSS(options)}

    .chapter-body p {
      margin: 0 0 9pt 0;
      ${options.justifyBody === "yes" ? 'text-align: justify;' : 'text-align: left;'}
      text-indent: ${inch(options.paragraphIndent)};
      orphans: 2;
      widows: 2;
    }

    .chapter-body p:first-of-type,
    .chapter-body p.first-para { text-indent: 0; }

    .drop-cap {
      float: left;
      font-size: 3.5em;
      line-height: 0.8;
      padding-right: 0.1em;
      font-weight: bold;
    }

    .back {
      page: chapter;
      break-before: right;
    }
    .back h2 { text-align: center; font-size: 16pt; margin: 0 0 10pt 0; }
    .back .body p { margin: 0 0 9pt 0; }
  </style>
</head>
<body>
  <div class="title-page">
    <h1 class="book-title">${esc(options.title)}</h1>
    ${options.subtitle ? `<h2 class="book-subtitle">${esc(options.subtitle)}</h2>` : ''}
    <h3 class="book-author">${esc(options.author)}</h3>
  </div>

  <div class="copy">
    <h2>Copyright</h2>
    <div class="block">
      <div>&copy; ${esc(options.copyrightYear)} ${esc(options.author)}</div>
      <div>All rights reserved. No part of this book may be reproduced in any form without written permission from the publisher.</div>
      ${options.imprintPublisher ? `<div>Published by ${esc(options.imprintPublisher)}</div>` : ''}
      <div>All characters, events, and places are either products of the author's imagination or used fictitiously.</div>
    </div>
  </div>

  ${options.dedication ? `
  <div class="dedication">
    <div class="text">${esc(options.dedication)}</div>
  </div>
  ` : ''}

  ${generateToc()}

  ${chapters.map((chapter, i) => generateChapterHtml(chapter, i)).join('\n')}

  ${options.acknowledgments ? `
  <div class="back">
    <h2>Acknowledgments</h2>
    <div class="body">
      <p>${esc(options.acknowledgments)}</p>
    </div>
  </div>
  ` : ''}
</body>
</html>`;

  return html;
}

async function generatePdfWithPdfBolt(html: string): Promise<Buffer> {
  try {
    const apiKey = process.env.PDFBOLT_API_KEY || PDFBOLT_API_KEY;

    // Encode HTML to base64 as required by PDFBolt
    const base64Html = Buffer.from(html).toString('base64');

    const response = await fetch("https://api.pdfbolt.com/v1/direct", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        html: base64Html,
        waitUntil: "networkidle",
        waitForFunction: "() => window.pagedRendered === true",
        printBackground: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("PDFBolt error:", errorText);
      throw new Error(`PDFBolt API error: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error("PDFBolt generation error:", error);
    throw error;
  }
}

function generateDocx(chapters: Chapter[], options: BookFormattingOptions): Promise<Buffer> {
  const trimSize = trimSizeOptions.find(t => t.value === options.trimSize);
  const pageWidth = (trimSize?.width || 6) * 1440;
  const pageHeight = (trimSize?.height || 9) * 1440;
  const marginInTwips = 1440;
  const gutterMargin = getGutterMargin(chapters.length * 5) * 1440;

  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      children: [new TextRun({ text: options.title, bold: true, size: 48 })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 4800, after: 240 },
    }),
  );

  if (options.subtitle) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: options.subtitle, italics: true, size: 28 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
    );
  }

  children.push(
    new Paragraph({
      children: [new TextRun({ text: options.author, size: 24 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 2400 },
    }),
  );

  children.push(new Paragraph({ children: [new PageBreak()] }));

  children.push(
    new Paragraph({
      children: [new TextRun({ text: `Copyright © ${options.copyrightYear} ${options.author}`, size: 20 })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 2400 },
    }),
  );

  if (options.imprintPublisher) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Published by ${options.imprintPublisher}`, size: 20 })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 240 },
      }),
    );
  }

  children.push(
    new Paragraph({
      children: [new TextRun({ text: "All rights reserved.", size: 18 })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 480 },
    }),
  );

  if (options.dedication) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        children: [new TextRun({ text: options.dedication, italics: true, size: 24 })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 2400 },
      }),
    );
  }

  if (options.tocStyle && options.tocStyle !== "none") {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Table of Contents", bold: true, size: 36 })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 1200, after: 720 },
      }),
    );

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i];
      const showLabel = shouldShowChapterLabel(chapter);
      const chapterNum = (chapter as any).chapterNumber || (i + 1);
      const title = cleanTitle(chapter.title);

      let tocText: TextRun[];
      if (showLabel) {
        tocText = [new TextRun({ text: `Chapter ${chapterNum}: ${title}`, size: 22 })];
      } else {
        tocText = [new TextRun({ text: title, size: 22 })];
      }

      children.push(
        new Paragraph({
          children: tocText,
          spacing: { after: 180 },
          indent: { left: 720 },
        }),
      );
    }
  }

  for (let chapterIndex = 0; chapterIndex < chapters.length; chapterIndex++) {
    const chapter = chapters[chapterIndex];
    const showLabel = shouldShowChapterLabel(chapter);
    const chapterNum = (chapter as any).chapterNumber || (chapterIndex + 1);
    const title = cleanTitle(chapter.title);

    children.push(new Paragraph({ children: [new PageBreak()] }));

    if (showLabel) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `C H A P T E R  ${chapterNum}`, size: 22, color: "333333" })],
          alignment: AlignmentType.CENTER,
          spacing: { before: 2400, after: 240 },
        }),
      );
    }

    children.push(
      new Paragraph({
        children: [new TextRun({ text: title, bold: true, size: options.chapterTitleSize * 2 })],
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { before: showLabel ? 120 : 2400, after: 240 },
      }),
    );

    children.push(
      new Paragraph({
        children: [new TextRun({ text: "────────────────", size: 20, color: "333333" })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 720 },
      }),
    );

    const paragraphs = splitIntoParagraphs(chapter.body);
    for (let paraIndex = 0; paraIndex < paragraphs.length; paraIndex++) {
      const para = paragraphs[paraIndex];
      const isFirstParagraph = paraIndex === 0;
      const type = getSectionType(chapter);
      const useDropCap = options.useDropCaps && isFirstParagraph && para.length > 1 && type === "chapter";

      if (useDropCap) {
        const firstLetter = para.charAt(0).toUpperCase();
        const restOfText = para.slice(1).trim();
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: firstLetter, bold: true, size: options.bodySize * 5 }),
              new TextRun({ text: restOfText, size: options.bodySize * 2 }),
            ],
            alignment: options.justifyBody === "yes" ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
            spacing: { 
              line: Math.round(parseFloat(options.lineSpacing) * 240),
              after: 120,
            },
          }),
        );
      } else {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: para.trim(), size: options.bodySize * 2 })],
            alignment: options.justifyBody === "yes" ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
            indent: { firstLine: isFirstParagraph ? 0 : options.paragraphIndent * 1440 },
            spacing: { 
              line: Math.round(parseFloat(options.lineSpacing) * 240),
              after: 120,
            },
          }),
        );
      }
    }
  }

  if (options.acknowledgments) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Acknowledgments", bold: true, size: 32 })],
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
    );
    children.push(
      new Paragraph({
        children: [new TextRun({ text: options.acknowledgments, size: options.bodySize * 2 })],
        alignment: options.justifyBody === "yes" ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
        spacing: { line: Math.round(parseFloat(options.lineSpacing) * 240) },
      }),
    );
  }

  const headers: { default?: Header } = {};
  const footers: { default?: Footer } = {};

  if (options.headerStyle === 'book-title') {
    headers.default = new Header({
      children: [new Paragraph({
        children: [new TextRun({ text: options.title, size: 18, color: "666666" })],
        alignment: AlignmentType.CENTER,
      })],
    });
  } else if (options.headerStyle === 'chapter-title') {
    headers.default = new Header({
      children: [new Paragraph({
        children: [new TextRun({ text: "Chapter", size: 18, color: "666666" })],
        alignment: AlignmentType.CENTER,
      })],
    });
  } else if (options.headerStyle === 'alternating') {
    headers.default = new Header({
      children: [new Paragraph({
        children: [new TextRun({ text: options.title, size: 18, color: "666666" })],
        alignment: AlignmentType.CENTER,
      })],
    });
  }

  if (options.pageNumberStyle === 'bottom-center') {
    footers.default = new Footer({
      children: [new Paragraph({
        children: [new TextRun({ children: [PageNumber.CURRENT] })],
        alignment: AlignmentType.CENTER,
      })],
    });
  } else if (options.pageNumberStyle === 'bottom-outside' || options.pageNumberStyle === 'top-outside') {
    footers.default = new Footer({
      children: [new Paragraph({
        children: [new TextRun({ children: [PageNumber.CURRENT] })],
        alignment: AlignmentType.RIGHT,
      })],
    });
  }

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { width: pageWidth, height: pageHeight },
          margin: {
            top: marginInTwips,
            right: marginInTwips,
            bottom: marginInTwips,
            left: marginInTwips + gutterMargin,
          },
        },
      },
      headers: Object.keys(headers).length > 0 ? headers : undefined,
      footers: Object.keys(footers).length > 0 ? footers : undefined,
      children,
    }],
  });

  return Packer.toBuffer(doc);
}

function generateHtml(chapters: Chapter[], options: BookFormattingOptions): string {
  return generateHtmlForPdfBolt(chapters, options);
}

function generateEpubHtml(chapters: Chapter[], options: BookFormattingOptions): string {
  const esc = (s: string) => String(s ?? '').replace(/[<>]/g, m => ({'<':'&lt;','>':'&gt;'}[m]));

  const fontOption = fontFamilyOptions.find(f => f.value === options.fontFamily);
  const fontFamily = fontOption?.css || 'Georgia, serif';

  // Generate chapter HTML for EPUB
  const generateChapterHtml = (chapter: Chapter, index: number): string => {
    const paragraphs = splitIntoParagraphs(chapter.body);

    const bodyHtml = paragraphs.map((para, paraIndex) => {
      const text = para.trim();
      if (!text) return '';

      // First paragraph with drop cap if enabled
      if (options.useDropCaps && paraIndex === 0 && text.length > 1) {
        const firstLetter = text.charAt(0).toUpperCase();
        const rest = text.slice(1);
        return `<p class="first-para"><span class="drop-cap">${esc(firstLetter)}</span>${esc(rest)}</p>`;
      }

      return `<p${paraIndex === 0 ? ' class="first-para"' : ''}>${esc(text)}</p>`;
    }).filter(Boolean).join('\n');

    return `
  <section class="chapter" id="chapter-${index + 1}">
    <h1 class="chapter-title">${esc(cleanTitle(chapter.title))}</h1>
    <div class="chapter-body">
      ${bodyHtml}
    </div>
  </section>`;
  };

  // EPUB-specific CSS (simpler than print CSS)
  const css = `
    body {
      font-family: ${fontFamily};
      font-size: ${options.bodySize}pt;
      line-height: ${options.lineSpacing};
      margin: 1em;
    }

    h1.book-title {
      font-size: 2em;
      font-weight: bold;
      text-align: center;
      margin: 2em 0 1em 0;
    }

    h2.book-subtitle {
      font-size: 1.5em;
      text-align: center;
      margin: 0 0 1em 0;
    }

    h3.book-author {
      font-size: 1.2em;
      text-align: center;
      margin: 0.5em 0 2em 0;
    }

    .chapter {
      margin: 2em 0;
      page-break-before: always;
    }

    h1.chapter-title {
      font-size: ${Math.max(options.chapterTitleSize, 20)}pt;
      font-weight: bold;
      text-align: center;
      margin: 2em 0 1em 0;
    }

    .chapter-body p {
      margin: 0 0 1em 0;
      ${options.justifyBody === 'yes' ? 'text-align: justify;' : 'text-align: left;'}
      text-indent: ${options.paragraphIndent}em;
    }

    .chapter-body p.first-para {
      text-indent: 0;
    }

    .drop-cap {
      float: left;
      font-size: 3em;
      line-height: 0.8;
      padding-right: 0.1em;
      font-weight: bold;
    }
  `;

  // Generate EPUB-compatible HTML
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${esc(options.title)}</title>
  <style>${css}</style>
</head>
<body>
  <section class="title-page" epub:type="titlepage">
    <h1 class="book-title">${esc(options.title)}</h1>
    ${options.subtitle ? `<h2 class="book-subtitle">${esc(options.subtitle)}</h2>` : ''}
    <h3 class="book-author">${esc(options.author)}</h3>
  </section>

  ${chapters.map((ch, i) => generateChapterHtml(ch, i)).join('\n')}
</body>
</html>`;
}

async function sendEmailWithAttachment(
  to: string,
  subject: string,
  body: string,
  attachmentBuffer: Buffer,
  attachmentName: string
): Promise<boolean> {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text: body,
      attachments: [{
        filename: attachmentName,
        content: attachmentBuffer,
      }],
    });

    return true;
  } catch (error) {
    console.error("Email sending error:", error);
    return false;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register HR routes
  registerHRRoutes(app);

  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { buffer, originalname, mimetype } = req.file;
      let parsed: ParsedDocument;

      if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          originalname.endsWith('.docx')) {
        parsed = await parseDocx(buffer);
      } else if (mimetype === "application/pdf" || originalname.endsWith('.pdf')) {
        parsed = await parsePdf(buffer);
      } else if (mimetype === "text/plain" || originalname.endsWith('.txt')) {
        parsed = parseTxt(buffer);
      } else {
        return res.status(400).json({ error: "Unsupported file format. Please upload DOCX, PDF, or TXT." });
      }

      res.json({
        success: true,
        chapters: parsed.chapters,
        sections: parsed.sections,
        suggestedTitle: parsed.suggestedTitle,
        suggestedAuthor: parsed.suggestedAuthor,
        estimatedPageCount: parsed.estimatedPageCount,
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to process file" });
    }
  });

  app.post("/api/format", async (req, res) => {
    try {
      const { formattingOptions, coverOptions, chapters } = req.body;

      const validatedOptions = bookFormattingSchema.parse(formattingOptions);
      const validatedChapters = chapters as Chapter[];

      if (!validatedChapters || validatedChapters.length === 0) {
        return res.status(400).json({ error: "No chapters provided" });
      }

      let aiCheckResults: AiCheckResult | undefined;
      if (validatedOptions.enableAiCheck) {
        aiCheckResults = await runAiQualityCheck(validatedChapters, validatedOptions);
      }

      let processedChapters = validatedChapters;
      if (validatedOptions.enableAiContentFilter) {
        processedChapters = await runAiContentFilter(validatedChapters);
      }

      let buffer: Buffer;
      let contentType: string;
      let extension: string;

      switch (validatedOptions.exportFormat) {
        case "docx":
          buffer = await generateDocx(processedChapters, validatedOptions);
          contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
          extension = "docx";
          break;
        case "html":
          const html = generateHtml(processedChapters, validatedOptions);
          buffer = Buffer.from(html, 'utf-8');
          contentType = "text/html";
          extension = "html";
          break;
        case "epub":
          // Generates EPUB-compatible HTML (proper .epub with cover/TOC requires epub-gen library)
          const epubHtml = generateEpubHtml(processedChapters, validatedOptions);
          buffer = Buffer.from(epubHtml, 'utf-8');
          contentType = "application/xhtml+xml"; // EPUB uses XHTML
          extension = "html"; // Note: Will be .html until proper EPUB packaging is added
          break;
        case "pdf":
          const pdfHtml = generateHtmlForPdfBolt(processedChapters, validatedOptions);
          buffer = await generatePdfWithPdfBolt(pdfHtml);
          contentType = "application/pdf";
          extension = "pdf";
          break;
        default:
          buffer = await generateDocx(processedChapters, validatedOptions);
          contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
          extension = "docx";
          break;
      }

      const filename = `${validatedOptions.title.replace(/[^a-zA-Z0-9]/g, '_')}.${extension}`;

      const base64Data = buffer.toString('base64');

      const result: FormattingResult = {
        success: true,
        filename,
        aiCheckResults,
        downloadData: base64Data,
        contentType,
      };

      if (validatedOptions.email) {
        await sendEmailWithAttachment(
          validatedOptions.email,
          `Your formatted book: ${validatedOptions.title}`,
          `Hi,\n\nPlease find your formatted book "${validatedOptions.title}" attached.\n\nBest regards,\nBook Formatter`,
          buffer,
          filename
        );
      }

      res.json(result);
    } catch (error) {
      console.error("Format error:", error);
      res.status(500).json({ 
        success: false, 
        error: error instanceof Error ? error.message : "Failed to format book" 
      });
    }
  });

  app.post("/api/cover/generate", async (req, res) => {
    try {
      const options = coverDesignSchema.parse(req.body);

      let backgroundImage: string | null = null;
      if (options.generateBackground && options.backgroundPrompt) {
        backgroundImage = await generateCoverBackground(options.backgroundPrompt);
      }

      const result: CoverGenerationResult = {
        success: true,
        frontCoverUrl: backgroundImage || undefined,
      };

      res.json(result);
    } catch (error) {
      console.error("Cover generation error:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate cover",
      });
    }
  });

  app.get("/api/download/:objectPath(*)", async (req, res) => {
    try {
      const objectPath = `/objects/${req.params.objectPath}`;
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      res.setHeader('Content-Disposition', `attachment`);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Download error:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "File not found" });
      }
      res.status(500).json({ error: "Failed to download file" });
    }
  });

  return httpServer;
}
