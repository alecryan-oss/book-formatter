import { z } from "zod";
import { pgTable, text, serial, integer, timestamp, boolean, decimal, date, varchar, pgEnum } from "drizzle-orm/pg-core";

export const trimSizeOptions = [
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
] as const;

export const fontFamilyOptions = [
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
] as const;

export const titleFontOptions = [
  { value: "same", label: "Same as Body" },
  { value: "playfair", label: "Playfair Display", css: "'Playfair Display', serif" },
  { value: "montserrat", label: "Montserrat", css: "Montserrat, sans-serif" },
  { value: "poppins", label: "Poppins", css: "Poppins, sans-serif" },
  { value: "lora", label: "Lora", css: "Lora, serif" },
  { value: "merriweather", label: "Merriweather", css: "Merriweather, serif" },
  { value: "georgia", label: "Georgia", css: "Georgia, serif" },
  { value: "times", label: "Times New Roman", css: "'Times New Roman', Times, serif" },
] as const;

export const lineSpacingOptions = [
  { value: "1", label: "Single (1.0)" },
  { value: "1.15", label: "1.15" },
  { value: "1.5", label: "1.5" },
  { value: "2", label: "Double (2.0)" },
] as const;

export const marginOptions = [
  { value: "normal", label: "Normal (1\" all sides)" },
  { value: "narrow", label: "Narrow (0.5\" all sides)" },
  { value: "moderate", label: "Moderate (1\" top/bottom, 0.75\" sides)" },
  { value: "wide", label: "Wide (1\" top/bottom, 1.25\" sides)" },
  { value: "custom", label: "Custom (based on page count)" },
] as const;

export const paperTypeOptions = [
  { value: "white", label: "White Paper" },
  { value: "cream", label: "Cream Paper" },
] as const;

export const bookTypeOptions = [
  { value: "paperback", label: "Paperback" },
  { value: "hardcover", label: "Hardcover" },
  { value: "ebook", label: "eBook" },
] as const;

export const exportFormatOptions = [
  { value: "pdf", label: "PDF" },
  { value: "docx", label: "DOCX (Word)" },
  { value: "epub", label: "EPUB" },
  { value: "html", label: "HTML" },
] as const;

export const tocStyleOptions = [
  { value: "none", label: "No Table of Contents" },
  { value: "simple", label: "Simple List", description: "Chapter titles only" },
  { value: "numbered", label: "Numbered List", description: "Chapter 1: Title" },
  { value: "dotted", label: "Dot Leaders", description: "Chapter Title ........... 1" },
  { value: "detailed", label: "Detailed", description: "Chapter X: Title format" },
] as const;

export const chapterHeadingStyleOptions = [
  { value: "simple", label: "Simple", description: "Chapter title only" },
  { value: "numbered", label: "Numbered", description: "Chapter 1: Title" },
  { value: "elegant", label: "Elegant", description: "Large number with decorative separator and title" },
  { value: "modern", label: "Modern", description: "CHAPTER 1 with title below" },
  { value: "classic", label: "Classic", description: "Centered number, ornament, and italicized title" },
] as const;

export const headerStyleOptions = [
  { value: "none", label: "No Headers" },
  { value: "book-title", label: "Book Title Only" },
  { value: "chapter-title", label: "Chapter Title Only" },
  { value: "alternating", label: "Alternating", description: "Book title on left, chapter on right pages" },
] as const;

export const pageNumberStyleOptions = [
  { value: "none", label: "No Page Numbers" },
  { value: "bottom-center", label: "Bottom Center" },
  { value: "bottom-outside", label: "Bottom Outside Corners" },
  { value: "top-outside", label: "Top Outside Corners" },
] as const;

export const bookFormattingSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().optional(),
  author: z.string().min(1, "Author is required"),
  imprintPublisher: z.string().optional(),
  copyrightYear: z.string().min(4, "Copyright year is required"),
  dedication: z.string().optional(),
  acknowledgments: z.string().optional(),
  tocStyle: z.string().default("simple"),
  trimSize: z.string().min(1, "Trim size is required"),
  marginOption: z.string().default("custom"),
  titleFont: z.string().default("same"),
  fontFamily: z.string().min(1, "Font family is required"),
  bodySize: z.number().min(8).max(24).default(12),
  chapterTitleSize: z.number().min(12).max(48).default(20),
  chapterHeadingStyle: z.string().default("elegant"),
  paragraphIndent: z.number().min(0).max(1).default(0.25),
  lineSpacing: z.union([z.string(), z.number()]).transform(v => String(v)).default("1.5"),
  justifyBody: z.enum(["yes", "no"]).default("yes"),
  headerStyle: z.string().default("alternating"),
  pageNumberStyle: z.string().default("bottom-center"),
  bookType: z.string().default("paperback"),
  paperType: z.string().default("white"),
  enableAiCheck: z.boolean().default(false),
  enableAiContentFilter: z.boolean().default(false),
  includeCoverDesign: z.boolean().default(true),
  useDropCaps: z.boolean().default(true),
  exportFormat: z.string().default("pdf"),
  email: z.string().email().optional().or(z.literal("")),
});

export type BookFormattingOptions = z.infer<typeof bookFormattingSchema>;

export const coverFontOptions = [
  { value: "playfair", label: "Playfair Display", css: "'Playfair Display', serif", style: "elegant" },
  { value: "montserrat", label: "Montserrat", css: "Montserrat, sans-serif", style: "modern" },
  { value: "poppins", label: "Poppins", css: "Poppins, sans-serif", style: "modern" },
  { value: "lora", label: "Lora", css: "Lora, serif", style: "classic" },
  { value: "merriweather", label: "Merriweather", css: "Merriweather, serif", style: "classic" },
  { value: "georgia", label: "Georgia", css: "Georgia, serif", style: "classic" },
  { value: "times", label: "Times New Roman", css: "'Times New Roman', Times, serif", style: "traditional" },
  { value: "oswald", label: "Oswald", css: "Oswald, sans-serif", style: "bold" },
  { value: "raleway", label: "Raleway", css: "Raleway, sans-serif", style: "elegant" },
  { value: "cormorant", label: "Cormorant Garamond", css: "'Cormorant Garamond', serif", style: "elegant" },
  { value: "cinzel", label: "Cinzel", css: "Cinzel, serif", style: "decorative" },
  { value: "bebas", label: "Bebas Neue", css: "'Bebas Neue', sans-serif", style: "bold" },
  { value: "abril", label: "Abril Fatface", css: "'Abril Fatface', serif", style: "decorative" },
  { value: "dancing", label: "Dancing Script", css: "'Dancing Script', cursive", style: "script" },
  { value: "great-vibes", label: "Great Vibes", css: "'Great Vibes', cursive", style: "script" },
] as const;

export const gradientTypeOptions = [
  { value: "solid", label: "Solid Color" },
  { value: "linear-vertical", label: "Linear (Top to Bottom)" },
  { value: "linear-horizontal", label: "Linear (Left to Right)" },
  { value: "linear-diagonal", label: "Linear (Diagonal)" },
  { value: "radial", label: "Radial (Center)" },
  { value: "radial-corner", label: "Radial (Corner)" },
] as const;

export const gradientPresets = [
  { value: "custom", label: "Custom Colors", colors: [] },
  { value: "midnight", label: "Midnight", colors: ["#0f0c29", "#302b63", "#24243e"] },
  { value: "sunset", label: "Sunset", colors: ["#f12711", "#f5af19"] },
  { value: "ocean", label: "Ocean Deep", colors: ["#2193b0", "#6dd5ed"] },
  { value: "forest", label: "Forest", colors: ["#134e5e", "#71b280"] },
  { value: "royal", label: "Royal Purple", colors: ["#141e30", "#243b55"] },
  { value: "wine", label: "Wine", colors: ["#4a0e0e", "#8b0000", "#3d0000"] },
  { value: "golden", label: "Golden Hour", colors: ["#f7971e", "#ffd200"] },
  { value: "noir", label: "Noir", colors: ["#000000", "#434343"] },
  { value: "cream", label: "Cream Paper", colors: ["#f5f5dc", "#faf0e6"] },
  { value: "arctic", label: "Arctic", colors: ["#e6dada", "#274046"] },
  { value: "ember", label: "Ember", colors: ["#480048", "#c04848"] },
] as const;

export const textPositionOptions = [
  { value: "top", label: "Top", description: "Title at top, author at bottom" },
  { value: "center", label: "Center", description: "Title and author centered" },
  { value: "bottom", label: "Bottom", description: "Title and author at bottom" },
  { value: "split", label: "Split", description: "Title at top, author at bottom" },
] as const;

export const coverLayoutTemplates = [
  { value: "classic", label: "Classic", description: "Traditional centered layout with elegant spacing" },
  { value: "modern", label: "Modern", description: "Clean minimalist design with bold typography" },
  { value: "minimalist", label: "Minimalist", description: "Sparse layout with lots of whitespace" },
  { value: "bold", label: "Bold", description: "Large impactful title with strong presence" },
  { value: "elegant", label: "Elegant", description: "Refined serif typography with decorative elements" },
  { value: "vintage", label: "Vintage", description: "Retro-inspired design with ornamental touches" },
] as const;

export const coverDesignSchema = z.object({
  frontTitle: z.string().min(1, "Title is required"),
  frontSubtitle: z.string().optional(),
  frontAuthor: z.string().min(1, "Author is required"),
  spineTitle: z.string().optional(),
  spineAuthor: z.string().optional(),
  backBlurb: z.string().optional(),
  backAuthorBio: z.string().optional(),
  isbn: z.string().optional(),
  trimSize: z.string().min(1, "Trim size is required"),
  pageCount: z.number().min(24).max(828).default(100),
  paperType: z.string().default("white"),
  backgroundPrompt: z.string().optional(),
  primaryColor: z.string().default("#1a365d"),
  secondaryColor: z.string().default("#ffffff"),
  titleFontFamily: z.string().default("playfair"),
  subtitleFontFamily: z.string().default("playfair"),
  authorFontFamily: z.string().default("montserrat"),
  generateBackground: z.boolean().default(false),
  gradientType: z.string().default("solid"),
  gradientPreset: z.string().default("custom"),
  gradientColor2: z.string().default("#0f172a"),
  gradientColor3: z.string().optional(),
  textPosition: z.string().default("center"),
  coverLayout: z.string().default("classic"),
});

export type CoverDesignOptions = z.infer<typeof coverDesignSchema>;

export interface Chapter {
  title: string;
  body: string;
  index: number;
}

export interface BookAST {
  meta: BookFormattingOptions;
  chapters: Chapter[];
  frontMatter: {
    titlePage: boolean;
    copyright: boolean;
    dedication: boolean;
    toc: boolean;
    acknowledgments: boolean;
  };
  images: Array<{ placeholder: string; src: string }>;
}

export interface FormattingResult {
  success: boolean;
  downloadUrl?: string;
  downloadData?: string;
  contentType?: string;
  filename?: string;
  aiCheckResults?: AiCheckResult;
  error?: string;
}

export interface AiCheckResult {
  passed: boolean;
  issues: Array<{
    type: "warning" | "error";
    message: string;
    location?: string;
  }>;
  suggestions: string[];
}

export interface CoverGenerationResult {
  success: boolean;
  frontCoverUrl?: string;
  backCoverUrl?: string;
  spineCoverUrl?: string;
  fullCoverUrl?: string;
  error?: string;
}

export function getGutterMargin(pageCount: number): number {
  if (pageCount <= 150) return 0.375;
  if (pageCount <= 300) return 0.5;
  if (pageCount <= 500) return 0.625;
  if (pageCount <= 700) return 0.75;
  return 0.875;
}

export function getBleedDimensions(trimSize: string): { width: number; height: number } {
  const size = trimSizeOptions.find(s => s.value === trimSize);
  if (!size) return { width: 5.125, height: 8.25 };
  return {
    width: size.width + 0.125,
    height: size.height + 0.25,
  };
}

export function calculateSpineWidth(pageCount: number, paperType: string): number {
  const ppi = paperType === "cream" ? 444 : 400;
  return pageCount / ppi;
}

export interface BookTemplateSettings {
  trimSize: string;
  fontFamily: string;
  bodySize: number;
  lineSpacing: string;
  paragraphIndent: number;
  justifyBody: "yes" | "no";
  marginOption: string;
  titleFont?: string;
  chapterTitleSize?: number;
}

export interface BookTemplate {
  id: string;
  name: string;
  description: string;
  settings: BookTemplateSettings | null;
}

export const bookTemplates: BookTemplate[] = [
  {
    id: "fiction",
    name: "Fiction",
    description: "Classic fiction formatting with elegant typography",
    settings: {
      trimSize: "6x9",
      fontFamily: "georgia",
      bodySize: 12,
      lineSpacing: "1.5",
      paragraphIndent: 0.3,
      justifyBody: "yes",
      marginOption: "custom",
      titleFont: "playfair",
      chapterTitleSize: 22,
    }
  },
  {
    id: "nonfiction",
    name: "Non-Fiction",
    description: "Professional non-fiction with clear readability",
    settings: {
      trimSize: "6x9",
      fontFamily: "times",
      bodySize: 11,
      lineSpacing: "1.15",
      paragraphIndent: 0.25,
      justifyBody: "yes",
      marginOption: "custom",
      titleFont: "montserrat",
      chapterTitleSize: 20,
    }
  },
  {
    id: "poetry",
    name: "Poetry",
    description: "Elegant poetry formatting with centered text",
    settings: {
      trimSize: "5x8",
      fontFamily: "garamond",
      bodySize: 12,
      lineSpacing: "1",
      paragraphIndent: 0,
      justifyBody: "no",
      marginOption: "wide",
      titleFont: "playfair",
      chapterTitleSize: 24,
    }
  },
  {
    id: "memoir",
    name: "Memoir",
    description: "Personal narrative with intimate feel",
    settings: {
      trimSize: "5.5x8.5",
      fontFamily: "palatino",
      bodySize: 12,
      lineSpacing: "1.5",
      paragraphIndent: 0.35,
      justifyBody: "yes",
      marginOption: "custom",
      titleFont: "lora",
      chapterTitleSize: 22,
    }
  },
  {
    id: "childrens",
    name: "Children's Book",
    description: "Large format with readable fonts for young readers",
    settings: {
      trimSize: "8x10",
      fontFamily: "open-sans",
      bodySize: 14,
      lineSpacing: "1.5",
      paragraphIndent: 0,
      justifyBody: "no",
      marginOption: "wide",
      titleFont: "poppins",
      chapterTitleSize: 28,
    }
  },
  {
    id: "textbook",
    name: "Textbook",
    description: "Academic formatting with clear structure",
    settings: {
      trimSize: "8.5x11",
      fontFamily: "arial",
      bodySize: 11,
      lineSpacing: "1.15",
      paragraphIndent: 0,
      justifyBody: "yes",
      marginOption: "moderate",
      titleFont: "montserrat",
      chapterTitleSize: 20,
    }
  },
  {
    id: "custom",
    name: "Custom",
    description: "Start from scratch with your own settings",
    settings: null
  }
];

// HR Management System Schema

// Enums
export const roleEnum = pgEnum('role', ['admin', 'employee', 'hr']);
export const leaveStatusEnum = pgEnum('leave_status', ['pending', 'approved', 'rejected']);
export const leaveTypeEnum = pgEnum('leave_type', ['sick', 'vacation', 'personal', 'maternity', 'paternity', 'unpaid']);
export const attendanceStatusEnum = pgEnum('attendance_status', ['present', 'late', 'absent', 'half_day']);
export const performanceRatingEnum = pgEnum('performance_rating', ['poor', 'below_average', 'average', 'good', 'excellent']);
export const screeningStatusEnum = pgEnum('screening_status', ['scheduled', 'in_progress', 'completed', 'on_hold']);

// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  role: roleEnum('role').default('employee').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertUserSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'employee', 'hr']).default('employee'),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Departments table
export const departments = pgTable('departments', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  managerId: integer('manager_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertDepartmentSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  managerId: z.number().optional(),
});
export type Department = typeof departments.$inferSelect;

// Positions table
export const positions = pgTable('positions', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  departmentId: integer('department_id'),
  salaryRange: varchar('salary_range', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertPositionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  departmentId: z.number().optional(),
  salaryRange: z.string().optional(),
});
export type Position = typeof positions.$inferSelect;

// Employees table
export const employees = pgTable('employees', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().unique(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phone: varchar('phone', { length: 20 }),
  dateOfBirth: date('date_of_birth'),
  hireDate: date('hire_date').notNull(),
  departmentId: integer('department_id'),
  positionId: integer('position_id'),
  salary: decimal('salary', { precision: 10, scale: 2 }),
  address: text('address'),
  emergencyContact: text('emergency_contact'),
  status: varchar('status', { length: 50 }).default('active').notNull(),
  profileImage: text('profile_image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertEmployeeSchema = z.object({
  userId: z.number(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  hireDate: z.string(),
  departmentId: z.number().optional(),
  positionId: z.number().optional(),
  salary: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
  status: z.string().default('active'),
  profileImage: z.string().optional(),
});
export type Employee = typeof employees.$inferSelect;

// Leaves table
export const leaves = pgTable('leaves', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').notNull(),
  leaveType: leaveTypeEnum('leave_type').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  reason: text('reason').notNull(),
  status: leaveStatusEnum('status').default('pending').notNull(),
  approvedBy: integer('approved_by'),
  approvedAt: timestamp('approved_at'),
  rejectionReason: text('rejection_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertLeaveSchema = z.object({
  employeeId: z.number(),
  leaveType: z.enum(['sick', 'vacation', 'personal', 'maternity', 'paternity', 'unpaid']),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(1),
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
});
export type Leave = typeof leaves.$inferSelect;

// Attendance table
export const attendance = pgTable('attendance', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').notNull(),
  date: date('date').notNull(),
  checkIn: timestamp('check_in'),
  checkOut: timestamp('check_out'),
  status: attendanceStatusEnum('status').default('present').notNull(),
  isLate: boolean('is_late').default(false),
  lateMinutes: integer('late_minutes').default(0),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertAttendanceSchema = z.object({
  employeeId: z.number(),
  date: z.string(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  status: z.enum(['present', 'late', 'absent', 'half_day']).default('present'),
  isLate: z.boolean().default(false),
  lateMinutes: z.number().default(0),
  notes: z.string().optional(),
});
export type Attendance = typeof attendance.$inferSelect;

// Perks table
export const perks = pgTable('perks', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  type: varchar('type', { length: 100 }), // e.g., health, wellness, transport, bonus
  value: decimal('value', { precision: 10, scale: 2 }),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertPerkSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.string().optional(),
  value: z.string().optional(),
  isActive: z.boolean().default(true),
});
export type Perk = typeof perks.$inferSelect;

// Employee Perks (junction table)
export const employeePerks = pgTable('employee_perks', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').notNull(),
  perkId: integer('perk_id').notNull(),
  assignedAt: timestamp('assigned_at').defaultNow().notNull(),
});

export const insertEmployeePerkSchema = z.object({
  employeeId: z.number(),
  perkId: z.number(),
});
export type EmployeePerk = typeof employeePerks.$inferSelect;

// Performance Reviews table
export const performanceReviews = pgTable('performance_reviews', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').notNull(),
  reviewerId: integer('reviewer_id').notNull(),
  reviewDate: date('review_date').notNull(),
  period: varchar('period', { length: 100 }), // e.g., Q1 2024, 2024, etc.
  rating: performanceRatingEnum('rating').notNull(),
  strengths: text('strengths'),
  weaknesses: text('weaknesses'),
  goals: text('goals'),
  comments: text('comments'),
  overallScore: integer('overall_score'), // 1-100
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertPerformanceReviewSchema = z.object({
  employeeId: z.number(),
  reviewerId: z.number(),
  reviewDate: z.string(),
  period: z.string(),
  rating: z.enum(['poor', 'below_average', 'average', 'good', 'excellent']),
  strengths: z.string().optional(),
  weaknesses: z.string().optional(),
  goals: z.string().optional(),
  comments: z.string().optional(),
  overallScore: z.number().min(1).max(100).optional(),
});
export type PerformanceReview = typeof performanceReviews.$inferSelect;

// HR Screenings table
export const hrScreenings = pgTable('hr_screenings', {
  id: serial('id').primaryKey(),
  candidateName: varchar('candidate_name', { length: 255 }).notNull(),
  candidateEmail: varchar('candidate_email', { length: 255 }).notNull(),
  candidatePhone: varchar('candidate_phone', { length: 20 }),
  positionApplied: varchar('position_applied', { length: 255 }).notNull(),
  resumeUrl: text('resume_url'),
  screeningDate: timestamp('screening_date'),
  interviewerId: integer('interviewer_id'),
  status: screeningStatusEnum('status').default('scheduled').notNull(),
  notes: text('notes'),
  rating: integer('rating'), // 1-10
  hired: boolean('hired').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertHrScreeningSchema = z.object({
  candidateName: z.string().min(1),
  candidateEmail: z.string().email(),
  candidatePhone: z.string().optional(),
  positionApplied: z.string().min(1),
  resumeUrl: z.string().optional(),
  screeningDate: z.string().optional(),
  interviewerId: z.number().optional(),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'on_hold']).default('scheduled'),
  notes: z.string().optional(),
  rating: z.number().min(1).max(10).optional(),
  hired: z.boolean().default(false),
});
export type HrScreening = typeof hrScreenings.$inferSelect;
