from django.db import migrations, models


def migrate_status_to_column(apps, schema_editor):
    Issue = apps.get_model("board", "Issue")
    Column = apps.get_model("board", "Column")
    mapping = {
        "open": "Backlog",
        "in_progress": "In Progress",
        "done": "Done",
    }
    for issue in Issue.objects.all():
        title = mapping.get(issue.status, "Backlog")
        column = Column.objects.filter(title=title).first()
        if not column:
            column = Column.objects.order_by("position").first()
        if column:
            issue.column = column
            issue.save(update_fields=["column"])


class Migration(migrations.Migration):

    dependencies = [
        ("board", "0004_issue_card"),
    ]

    operations = [
        migrations.AddField(
            model_name="issue",
            name="column",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=models.deletion.PROTECT,
                related_name="issues",
                to="board.column",
            ),
        ),
        migrations.RunPython(migrate_status_to_column, migrations.RunPython.noop),
        migrations.RemoveField(
            model_name="issue",
            name="status",
        ),
        migrations.AlterField(
            model_name="issue",
            name="column",
            field=models.ForeignKey(
                on_delete=models.deletion.PROTECT,
                related_name="issues",
                to="board.column",
            ),
        ),
    ]
