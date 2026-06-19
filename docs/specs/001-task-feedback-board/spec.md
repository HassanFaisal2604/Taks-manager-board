# Feature Specification: Task Feedback Board

**Feature Branch**: `001-task-feedback-board`

**Created**: 2026-06-19

**Status**: Approved

**Input**: Trello-inspired task feedback board with Linear design, Next.js + Django REST + PostgreSQL, single-user, no auth.

## User Scenarios & Testing

### User Story 1 - View Kanban Board (Priority: P1)

As a user, I want to see a board with columns (Backlog, In Progress, Review, Done) and cards so I can understand task status at a glance.

**Why this priority**: Core value — without the board view nothing else matters.

**Independent Test**: Load the app and see 4 columns with any seeded cards.

**Acceptance Scenarios**:

1. **Given** the app is running, **When** I open the homepage, **Then** I see a dark Linear-styled board with 4 columns.
2. **Given** the board is loaded, **When** I view a column, **Then** I see card titles or an empty state.

---

### User Story 2 - Manage Cards (Priority: P1)

As a user, I want to create, edit, and delete cards so I can track tasks.

**Why this priority**: Essential Trello-like functionality.

**Independent Test**: Add a card, edit its title, delete it — all persist after refresh.

**Acceptance Scenarios**:

1. **Given** a column, **When** I add a card with a title, **Then** it appears in that column.
2. **Given** a card, **When** I edit title/description, **Then** changes persist after refresh.
3. **Given** a card, **When** I delete it, **Then** it is removed from the board.

---

### User Story 3 - Move Cards (Priority: P2)

As a user, I want to drag cards between columns and reorder within a column so I can update task status.

**Why this priority**: Key Trello interaction after basic CRUD.

**Independent Test**: Drag a card to another column, refresh, position is preserved.

**Acceptance Scenarios**:

1. **Given** a card in Backlog, **When** I drag it to In Progress, **Then** it stays there after refresh.
2. **Given** multiple cards in a column, **When** I reorder them, **Then** order persists after refresh.

---

### User Story 4 - Leave Feedback (Priority: P2)

As a user, I want to add comments on a card so I can leave feedback on tasks.

**Why this priority**: "Task Feedback" is the product name — comments are the feedback mechanism.

**Independent Test**: Open card panel, add comment, see it in thread and count on tile.

**Acceptance Scenarios**:

1. **Given** a card, **When** I click it, **Then** a side panel shows details and comments.
2. **Given** the panel is open, **When** I submit a comment, **Then** it appears in the thread.
3. **Given** a card with comments, **When** I view the board, **Then** I see a comment count badge.

### Edge Cases

- Empty board/columns show helpful empty states
- API failure on drag reverts optimistic UI
- Escape key closes the card panel

## Requirements

### Functional Requirements

- FR-001: System MUST display one default board with 4 seeded columns
- FR-002: System MUST support card CRUD via REST API
- FR-003: System MUST support drag-and-drop card movement
- FR-004: System MUST support comments (feedback) per card
- FR-005: UI MUST use Linear design tokens from linear.app-DESIGN.md

### Key Entities

- **Board**: Container with title
- **Column**: Named lane with position ordering
- **Card**: Task with title, description, position within column
- **Comment**: Feedback text on a card
