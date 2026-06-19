from rest_framework import serializers

from .models import Board, Card, Column, Comment, Issue


def board_prefix(board: Board) -> str:
    parts = board.title.split()
    if not parts:
        return "TFB"
    prefix = "".join(word[0] for word in parts[:3]).upper()
    return prefix[:3] if prefix else "TFB"


class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ["id", "body", "created_at"]
        read_only_fields = ["id", "created_at"]


class CardSerializer(serializers.ModelSerializer):
    comment_count = serializers.SerializerMethodField()
    issue_id = serializers.SerializerMethodField()
    issue_key = serializers.SerializerMethodField()
    priority = serializers.SerializerMethodField()
    column_title = serializers.SerializerMethodField()
    board_title = serializers.SerializerMethodField()
    updated_at = serializers.SerializerMethodField()

    class Meta:
        model = Card
        fields = [
            "id",
            "column",
            "title",
            "description",
            "position",
            "color",
            "created_at",
            "updated_at",
            "comment_count",
            "issue_id",
            "issue_key",
            "priority",
            "column_title",
            "board_title",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "comment_count",
            "issue_id",
            "issue_key",
            "priority",
            "column_title",
            "board_title",
        ]

    def get_comment_count(self, obj):
        return obj.comments.count()

    def get_issue_id(self, obj):
        try:
            return obj.issue.id
        except Issue.DoesNotExist:
            return None

    def get_issue_key(self, obj):
        try:
            issue = obj.issue
            board = obj.column.board
            return f"{board_prefix(board)}-{issue.id}"
        except Issue.DoesNotExist:
            return None

    def get_priority(self, obj):
        try:
            return obj.issue.priority
        except Issue.DoesNotExist:
            return None

    def get_column_title(self, obj):
        return obj.column.title

    def get_board_title(self, obj):
        return obj.column.board.title

    def get_updated_at(self, obj):
        try:
            return obj.issue.updated_at
        except Issue.DoesNotExist:
            return obj.updated_at


class ColumnSerializer(serializers.ModelSerializer):
    cards = CardSerializer(many=True, read_only=True)

    class Meta:
        model = Column
        fields = ["id", "board", "title", "position", "color", "cards"]
        read_only_fields = ["id", "board", "position"]


class BoardSerializer(serializers.ModelSerializer):
    columns = ColumnSerializer(many=True, read_only=True)

    class Meta:
        model = Board
        fields = ["id", "title", "created_at", "columns"]
        read_only_fields = ["id", "created_at"]
