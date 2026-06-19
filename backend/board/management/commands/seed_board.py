from django.core.management.base import BaseCommand

from board.models import Board, Column


class Command(BaseCommand):
    help = "Create default board with 4 columns"

    def handle(self, *args, **options):
        if Board.objects.exists():
            self.stdout.write(self.style.WARNING("Board already exists, skipping seed."))
            return

        board = Board.objects.create(title="Task Feedback Board")
        columns = [
            ("Backlog", "#5e6ad2"),
            ("In Progress", "#828fff"),
            ("Review", "#7a7fad"),
            ("Done", "#27a644"),
        ]
        for i, (title, color) in enumerate(columns):
            Column.objects.create(board=board, title=title, position=i, color=color)

        self.stdout.write(self.style.SUCCESS(f"Created board '{board.title}' with {len(columns)} columns."))
