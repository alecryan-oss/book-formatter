# Design Guidelines: Book Formatting Application

## Design Approach

**System-Based Approach** using Material Design principles adapted for a document-focused productivity tool. This application prioritizes clarity, efficiency, and professional functionality over decorative elements. Draw inspiration from modern productivity tools like Notion (clean forms), Linear (organized workflows), and Canva (intuitive editing interfaces).

## Core Design Principles

1. **Clarity Over Decoration**: Every element serves a functional purpose
2. **Progressive Disclosure**: Show complexity only when needed
3. **Immediate Feedback**: Users always know the status of their operations
4. **Mobile-First Workflow**: Full functionality on all devices

## Typography System

**Font Families**: 
- Primary: Inter or Roboto (body text, forms, UI elements)
- Monospace: JetBrains Mono or Roboto Mono (file names, technical details)

**Hierarchy**:
- Page Titles: text-3xl font-semibold
- Section Headers: text-xl font-medium
- Subsection Headers: text-lg font-medium
- Body Text: text-base font-normal
- Helper Text: text-sm
- Captions/Labels: text-xs font-medium uppercase tracking-wide

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 24** for consistent rhythm
- Component padding: p-6 or p-8
- Section spacing: space-y-8 or space-y-12
- Form field gaps: gap-6
- Card padding: p-6 to p-8
- Page margins: px-4 md:px-6 lg:px-8

**Container Strategy**:
- Maximum width: max-w-7xl mx-auto
- Form sections: max-w-4xl
- Preview areas: Full width with internal constraints

## Component Library

### File Upload Zone
- Large drop area with dashed border (border-2 border-dashed)
- Icon + instructional text centered
- Drag-over state visual feedback
- Accepted file types clearly displayed
- File size limits shown
- After upload: File card showing name, size, type with remove option

### Form Sections
- Grouped in expansion panels or tabbed interface
- Clear section headers with descriptions
- Two-column grid on desktop (grid-cols-2 gap-6)
- Single column on mobile
- Input fields with floating labels or clear labels above
- Dropdown selects with search capability for long lists
- Helper text below inputs in muted styling
- Required field indicators

**Key Form Groups**:
1. Basic Info (Title, Author, ISBN)
2. Format Settings (Trim Size, Margins, Paper Type)
3. Typography (Font Family, Size, Line Spacing)
4. Structure (TOC, Chapter Breaks, Page Numbers)
5. Export Options (Format, Quality, Bleed)

### Preview Panel
- Side-by-side layout on desktop (split 50/50 with form)
- Tabbed interface for mobile (Form | Preview tabs)
- Book page mockup with accurate dimensions
- Zoom controls
- Chapter navigation sidebar
- Toggle between content preview and cover preview

### Cover Design Interface
- Three-panel view: Front | Spine | Back
- Canvas area for each panel with dimension labels
- AI prompt input for background generation
- Upload option for custom backgrounds
- Text overlay controls (title, author, blurb positioning)
- Template selection dropdown
- Barcode placement guide for back cover
- Export specifications display (with/without bleed)

### Action Buttons
- Primary CTA: Large, prominent (px-8 py-3 text-lg)
- Secondary actions: Standard size (px-6 py-2)
- Destructive actions: Clearly differentiated styling
- Button groups: Aligned right in forms, centered for main CTAs
- Loading states with spinner icons

### Progress Indicators
- Multi-step wizard with progress bar
- Step indicators showing: Upload → Format → Design → Export
- Current step highlighted, completed steps checked
- Clickable steps for navigation

### Export/Download Section
- Format selection cards (PDF, DOCX, EPUB, HTML)
- Quality settings per format
- File naming preview
- Download button with file size estimate
- Email delivery toggle with input field
- Success confirmation with action options

### Status Notifications
- Toast notifications (top-right corner)
- Inline validation messages
- AI check results panel (expandable list of issues/suggestions)
- Processing status overlay for long operations

## Mobile Adaptations

- Collapsible sections (accordion style)
- Bottom sheet for actions on mobile
- Floating action button for primary CTA
- Full-screen preview mode
- Swipe gestures for panel navigation
- Sticky headers during scroll

## Visual Rhythm

**Vertical Spacing**:
- Page sections: py-12 to py-16
- Card spacing: space-y-6
- Form groups: space-y-8
- Between major sections: my-16

**Horizontal Layout**:
- Desktop: Two-column split (form left, preview right)
- Tablet: Stacked with tabs
- Mobile: Single column, scrollable

## Iconography

Use **Heroicons** (outline style) for:
- Upload: CloudArrowUpIcon
- Document: DocumentTextIcon
- Settings: Cog6ToothIcon
- Preview: EyeIcon
- Download: ArrowDownTrayIcon
- Email: EnvelopeIcon
- Check: CheckCircleIcon
- Warning: ExclamationTriangleIcon
- Info: InformationCircleIcon
- Edit: PencilIcon

## Page Structure

**Main Layout**:
1. Header: App title, user account, help icon (h-16)
2. Progress bar (if multi-step)
3. Main content area (flex-1)
4. Footer: Links, support (h-12)

**Content Flow**:
- Upload → Configure → Preview → Export (linear wizard)
- OR Dashboard → Upload/Format/Design tabs (tabbed interface)
- Always visible: Save progress, Exit buttons

## Accessibility Considerations

- All form inputs have visible labels
- Focus indicators on all interactive elements
- Keyboard navigation through all workflows
- ARIA labels for icon-only buttons
- Error messages linked to form fields
- High contrast ratios for text
- Loading states announced to screen readers

## Animation Guidelines

**Minimal, purposeful animations only**:
- Page transitions: Subtle fade (200ms)
- Form validation: Shake on error (300ms)
- File upload: Progress bar fill
- Success states: Check mark animation (500ms)
- Panel expansion: Smooth slide (200ms)

**No animations for**:
- Background elements
- Decorative effects
- Hover states (use color/border changes only)

## Images

**Hero Section**: None - this is a utility application, jump straight to functionality

**Supporting Images**:
- Sample formatted page thumbnails in preview
- Cover design previews (user-generated)
- Tutorial screenshots in help section (if included)
- Empty state illustrations (simple, minimal line art)