from django.db import migrations, models


COLUMN_COLORS = {
    "Backlog": "#5e6ad2",
    "In Progress": "#828fff",
    "Review": "#7a7fad",
    "Done": "#27a644",
}


def set_column_colors(apps, schema_editor):
    Column = apps.get_model("board", "Column")
    for column in Column.objects.all():
        if column.title in COLUMN_COLORS:
            column.color = COLUMN_COLORS[column.title]
            column.save(update_fields=["color"])


class Migration(migrations.Migration):

    dependencies = [
        ("board", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="column",
            name="color",
            field=models.CharField(default="#5e6ad2", max_length=7),
            preserve_default=True,
        ),
        migrations.AddField(
            model_name="card",
            name="color",
            field=models.CharField(blank=True, default="", max_length=7),
            preserve_default=True,
        ),
        migrations.RunPython(set_column_colors, migrations.RunPython.noop),
    ]
