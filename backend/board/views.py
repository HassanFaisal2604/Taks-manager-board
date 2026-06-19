from django.db.models import Max, Prefetch
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .issue_serializers import IssueSerializer
from .issue_sync import sync_issue_from_card
from .models import Board, Card, Column, Comment, Issue
from .serializers import (
    BoardSerializer,
    CardSerializer,
    ColumnSerializer,
    CommentSerializer,
)


class BoardView(APIView):
    def get(self, request):
        board = Board.objects.prefetch_related(
            Prefetch(
                "columns",
                queryset=Column.objects.prefetch_related(
                    Prefetch(
                        "cards",
                        queryset=Card.objects.select_related(
                            "column__board"
                        ).prefetch_related("comments", "issue"),
                    )
                ),
            )
        ).first()
        if not board:
            return Response({"detail": "No board found. Run seed_board."}, status=404)
        serializer = BoardSerializer(board)
        return Response(serializer.data)


class ColumnViewSet(viewsets.ModelViewSet):
    queryset = Column.objects.all()
    serializer_class = ColumnSerializer

    def perform_create(self, serializer):
        board = Board.objects.first()
        if not board:
            board = Board.objects.create(title="Task Feedback Board")
        max_pos = board.columns.aggregate(Max("position"))["position__max"]
        position = (max_pos + 1) if max_pos is not None else 0
        serializer.save(board=board, position=position)


class CardViewSet(viewsets.ModelViewSet):
    queryset = Card.objects.all()
    serializer_class = CardSerializer

    def perform_create(self, serializer):
        column = serializer.validated_data["column"]
        max_pos = column.cards.aggregate(Max("position"))["position__max"]
        position = (max_pos + 1) if max_pos is not None else 0
        serializer.save(position=position)

    def perform_update(self, serializer):
        card = serializer.save()
        sync_issue_from_card(card)

    @action(detail=True, methods=["get", "post"])
    def comments(self, request, pk=None):
        card = self.get_object()
        if request.method == "GET":
            comments = card.comments.all()
            serializer = CommentSerializer(comments, many=True)
            return Response(serializer.data)

        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(card=card)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class IssueViewSet(viewsets.ModelViewSet):
    queryset = Issue.objects.all()
    serializer_class = IssueSerializer
    http_method_names = ["get", "post", "patch", "head", "options"]
