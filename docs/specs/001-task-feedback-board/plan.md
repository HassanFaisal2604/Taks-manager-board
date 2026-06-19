# Implementation Plan: Task Feedback Board

**Branch**: `001-task-feedback-board` | **Date**: 2026-06-19 | **Spec**: [spec.md](./spec.md)

## Summary

Build a single-user Trello-style kanban board with Linear dark-theme styling. Three implementation phases: foundation (API + scaffold), board UI (CRUD), drag-drop + feedback comments.

## Technical Context

**Language/Version**: Python 3.11+, TypeScript 5+, Node 20+

**Primary Dependencies**: Django 5, DRF, Next.js 15, Tailwind CSS 4, @dnd-kit

**Storage**: PostgreSQL 16

**Testing**: Manual verification per phase (no test suite in v1)

**Target Platform**: Local development (localhost)

**Constraints**: No auth, REST only, one board in UI, simplicity first per CLAUDE.md

## Constitution Check

- PASS: Stack matches constitution
- PASS: No auth in v1
- PASS: Linear UX tokens only, no Linear API
- PASS: dnd-kit for drag only

## Project Structure

```text
backend/
├── config/
├── board/
frontend/
├── app/
├── components/
├── lib/
docker-compose.yml
specs/001-task-feedback-board/
```

## API Contracts

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/board/` | Board + nested columns + cards + comment counts |
| POST | `/api/columns/` | Create column |
| PATCH | `/api/columns/{id}/` | Update column |
| POST | `/api/cards/` | Create card |
| PATCH | `/api/cards/{id}/` | Update card (column, position, fields) |
| DELETE | `/api/cards/{id}/` | Delete card |
| GET | `/api/cards/{id}/comments/` | List comments |
| POST | `/api/cards/{id}/comments/` | Add comment |

## Phase Breakdown

1. **Foundation**: Local PostgreSQL, Django models/API, Next.js scaffold, design tokens, seed
2. **Board UI**: Columns, cards, CRUD, Linear styling
3. **DnD + Feedback**: @dnd-kit, side panel, comments, README
