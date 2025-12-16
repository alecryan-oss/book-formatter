export const TRIM_SIZE_OPTIONS = [
  { value: "5x8", label: '5" x 8"', width: 5, height: 8 },
  { value: "5.06x7.81", label: '5.06" x 7.81"', width: 5.06, height: 7.81 },
  { value: "5.25x8", label: '5.25" x 8"', width: 5.25, height: 8 },
  { value: "5.5x8.5", label: '5.5" x 8.5"', width: 5.5, height: 8.5 },
  { value: "6x9", label: '6" x 9"', width: 6, height: 9 },
  { value: "6.14x9.21", label: '6.14" x 9.21"', width: 6.14, height: 9.21 },
  { value: "6.69x9.61", label: '6.69" x 9.61"', width: 6.69, height: 9.61 },
  { value: "7x10", label: '7" x 10"', width: 7, height: 10 },
  { value: "7.44x9.69", label: '7.44" x 9.69"', width: 7.44, height: 9.69 },
  { value: "7.5x9.25", label: '7.5" x 9.25"', width: 7.5, height: 9.25 },
  { value: "8x10", label: '8" x 10"', width: 8, height: 10 },
  { value: "8.25x6", label: '8.25" x 6"', width: 8.25, height: 6 },
  { value: "8.25x8.25", label: '8.25" x 8.25"', width: 8.25, height: 8.25 },
  { value: "8.5x8.5", label: '8.5" x 8.5"', width: 8.5, height: 8.5 },
  { value: "8.5x11", label: '8.5" x 11"', width: 8.5, height: 11 },
  { value: "8.27x11.69", label: '8.27" x 11.69" (A4)', width: 8.27, height: 11.69 },
];

export const FONT_FAMILY_OPTIONS = [
  { value: "times", label: "Times New Roman", css: "'Times New Roman', Times, serif" },
  { value: "georgia", label: "Georgia", css: "Georgia, serif" },
  { value: "garamond", label: "Garamond", css: "Garamond, 'EB Garamond', serif" },
  { value: "palatino", label: "Palatino", css: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
  { value: "baskerville", label: "Baskerville", css: "Baskerville, 'Libre Baskerville', serif" },
  { value: "merriweather", label: "Merriweather", css: "Merriweather, serif" },
  { value: "lora", label: "Lora", css: "Lora, serif" },
  { value: "source-serif", label: "Source Serif Pro", css: "'Source Serif 4', 'Source Serif Pro', serif" },
  { value: "playfair", label: "Playfair Display", css: "'Playfair Display', serif" },
  { value: "arial", label: "Arial", css: "Arial, Helvetica, sans-serif" },
  { value: "roboto", label: "Roboto", css: "Roboto, sans-serif" },
  { value: "open-sans", label: "Open Sans", css: "'Open Sans', sans-serif" },
];

export const TITLE_FONT_OPTIONS = [
  { value: "same", label: "Same as Body" },
  { value: "playfair", label: "Playfair Display", css: "'Playfair Display', serif" },
  { value: "montserrat", label: "Montserrat", css: "Montserrat, sans-serif" },
  { value: "poppins", label: "Poppins", css: "Poppins, sans-serif" },
  { value: "lora", label: "Lora", css: "Lora, serif" },
  { value: "merriweather", label: "Merriweather", css: "Merriweather, serif" },
  { value: "georgia", label: "Georgia", css: "Georgia, serif" },
  { value: "times", label: "Times New Roman", css: "'Times New Roman', Times, serif" },
];

export const LINE_SPACING_OPTIONS = [
  { value: "1", label: "Single (1.0)" },
  { value: "1.15", label: "1.15" },
  { value: "1.5", label: "1.5" },
  { value: "2", label: "Double (2.0)" },
];

export const MARGIN_OPTIONS = [
  { value: "normal", label: "Normal (1\" all sides)" },
  { value: "narrow", label: "Narrow (0.5\" all sides)" },
  { value: "moderate", label: "Moderate (1\" top/bottom, 0.75\" sides)" },
  { value: "wide", label: "Wide (1\" top/bottom, 1.25\" sides)" },
  { value: "custom", label: "Custom (based on page count)" },
];

export const PAPER_TYPE_OPTIONS = [
  { value: "white", label: "White Paper" },
  { value: "cream", label: "Cream Paper" },
];

export const BOOK_TYPE_OPTIONS = [
  { value: "paperback", label: "Paperback" },
  { value: "hardcover", label: "Hardcover" },
  { value: "ebook", label: "eBook" },
];

export const EXPORT_FORMAT_OPTIONS = [
  { value: "pdf", label: "PDF", icon: "FileText" },
  { value: "docx", label: "DOCX (Word)", icon: "FileType" },
  { value: "epub", label: "EPUB", icon: "BookOpen" },
  { value: "html", label: "HTML", icon: "Code" },
];

export const STEPS = [
  { id: 1, name: "Upload", description: "Upload your manuscript" },
  { id: 2, name: "Format", description: "Configure formatting options" },
  { id: 3, name: "Cover", description: "Design your book cover" },
  { id: 4, name: "Export", description: "Download formatted files" },
];

export { bookTemplates as BOOK_TEMPLATES } from "@shared/schema";
export type { BookTemplate, BookTemplateSettings } from "@shared/schema";

export { 
  coverFontOptions as COVER_FONT_OPTIONS,
  gradientTypeOptions as GRADIENT_TYPE_OPTIONS,
  gradientPresets as GRADIENT_PRESETS,
  textPositionOptions as TEXT_POSITION_OPTIONS,
  coverLayoutTemplates as COVER_LAYOUT_TEMPLATES,
  tocStyleOptions as TOC_STYLE_OPTIONS,
  chapterHeadingStyleOptions as CHAPTER_HEADING_STYLE_OPTIONS,
  headerStyleOptions as HEADER_STYLE_OPTIONS,
  pageNumberStyleOptions as PAGE_NUMBER_STYLE_OPTIONS,
} from "@shared/schema";
