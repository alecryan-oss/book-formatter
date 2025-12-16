# KDP Book Formatting Application

## Overview

This is a book formatting application designed for Amazon KDP (Kindle Direct Publishing) authors. It provides a multi-step workflow for uploading manuscripts, configuring formatting options, designing book covers, and exporting publication-ready files. The application parses DOCX, PDF, and TXT files, detects chapter structure, and generates professionally formatted documents with AI-assisted quality checks.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight routing library)
- **State Management**: TanStack React Query for server state, React Hook Form for form state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with HMR support

The frontend follows a page-based structure with reusable components. The main workflow is a multi-step form (Upload → Format → Cover Design → Export) managed in the Home page component.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful endpoints under `/api` prefix
- **File Processing**: Multer for file uploads (50MB limit), mammoth for DOCX parsing, pdf-parse for PDF extraction
- **Document Generation**: docx library for creating formatted Word documents
- **AI Integration**: OpenAI API for content quality checks and suggestions

The server uses a clean separation between route handlers and business logic. File processing happens in memory without persistent file storage for uploaded manuscripts.

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains both database schemas and Zod validation schemas
- **Object Storage**: Google Cloud Storage integration for generated files (via Replit's sidecar endpoint)
- **Session Storage**: In-memory storage currently (MemStorage class in `server/storage.ts`)

### Key Design Patterns
- **Shared Types**: TypeScript types and Zod schemas in `shared/` directory are used by both client and server
- **Form Validation**: Zod schemas with React Hook Form resolvers for consistent validation
- **API Client**: Custom fetch wrapper with error handling in `queryClient.ts`

### File Processing Pipeline
1. User uploads DOCX/PDF/TXT file
2. Server extracts text content and detects chapters
3. Formatting options applied based on user configuration
4. AI checks content for common issues
5. Formatted document generated and stored
6. Download link provided to user

## External Dependencies

### Cloud Services
- **Google Cloud Storage**: File storage for generated documents, accessed via Replit sidecar proxy at `http://127.0.0.1:1106`
- **OpenAI API**: Content analysis and formatting suggestions (configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables)
- **PostgreSQL Database**: Connection via `DATABASE_URL` environment variable

### Email Integration
- **Nodemailer**: Configured for sending formatted documents via email

### File Processing Libraries
- **mammoth**: DOCX to text extraction
- **pdf-parse**: PDF text extraction
- **docx**: Word document generation with custom formatting
- **archiver**: ZIP file creation for bundled exports

### UI Component Dependencies
- **Radix UI**: Headless components for accessibility (dialog, select, tabs, etc.)
- **Uppy**: File upload widget with drag-and-drop support
- **Lucide React**: Icon library
- **class-variance-authority**: Component variant management

### Key Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY`: OpenAI API key
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: OpenAI API base URL (optional)