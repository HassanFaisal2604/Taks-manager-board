from django.db.models import Max

from .models import Card, Column, Issue

PRIORITY_COLORS = {
    Issue.Priority.HIGH: "#e5484d",
    Issue.Priority.MEDIUM: "#5e6ad2",
    Issue.Priority.LOW: "#8a8f98",
}


def next_card_position(column: Column) -> int:
    max_pos = column.cards.aggregate(Max("position"))["position__max"]
    return (max_pos + 1) if max_pos is not None else 0


def create_card_for_issue(issue: Issue) -> Card:
    card = Card.objects.create(
        column=issue.column,
        title=issue.title,
        description=issue.description,
        color=PRIORITY_COLORS.get(issue.priority, ""),
        position=next_card_position(issue.column),
    )
    issue.card = card
    issue.save(update_fields=["card"])
    return card


def sync_card_from_issue(issue: Issue) -> None:
    if not issue.card_id:
        create_card_for_issue(issue)
        return

    card = issue.card
    card.title = issue.title
    card.description = issue.description
    card.color = PRIORITY_COLORS.get(issue.priority, "")
    if card.column_id != issue.column_id:
        card.column = issue.column
        card.position = next_card_position(issue.column)
    card.save()


def sync_issue_from_card(card: Card) -> None:
    try:
        issue = card.issue
    except Issue.DoesNotExist:
        return
    issue.title = card.title
    issue.description = card.description
    issue.column = card.column
    issue.save(update_fields=["title", "description", "column"])
