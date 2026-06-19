from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BoardView, CardViewSet, ColumnViewSet, IssueViewSet

router = DefaultRouter()
router.register("columns", ColumnViewSet, basename="column")
router.register("cards", CardViewSet, basename="card")
router.register("issues", IssueViewSet, basename="issue")

urlpatterns = [
    path("board/", BoardView.as_view(), name="board"),
    path("", include(router.urls)),
]
