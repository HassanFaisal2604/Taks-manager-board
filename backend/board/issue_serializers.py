from rest_framework import serializers

from .issue_sync import create_card_for_issue, sync_card_from_issue
from .models import Column, Issue


class IssueSerializer(serializers.ModelSerializer):
    card_id = serializers.IntegerField(source="card.id", read_only=True, allow_null=True)
    column_title = serializers.CharField(source="column.title", read_only=True)

    class Meta:
        model = Issue
        fields = [
            "id",
            "title",
            "description",
            "priority",
            "column",
            "column_title",
            "created_at",
            "updated_at",
            "card_id",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "card_id", "column_title"]

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title is required.")
        if len(value) > 200:
            raise serializers.ValidationError("Title must be 200 characters or fewer.")
        return value

    def validate_priority(self, value):
        valid = {c.value for c in Issue.Priority}
        if value not in valid:
            raise serializers.ValidationError(
                f"Priority must be one of: {', '.join(sorted(valid))}."
            )
        return value

    def validate_column(self, value):
        if value is None:
            raise serializers.ValidationError("Column is required.")
        return value

    def validate_description(self, value):
        return value.strip() if value else ""

    def create(self, validated_data):
        issue = Issue.objects.create(**validated_data)
        create_card_for_issue(issue)
        return issue

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        sync_card_from_issue(instance)
        return instance
