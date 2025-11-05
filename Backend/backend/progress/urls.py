from django.urls import path
from .views import ProgressListView, ProgressUpdateView

urlpatterns = [
    path("", ProgressListView.as_view(), name="progress-list"),
    path("<int:module_id>/update/", ProgressUpdateView.as_view(), name="progress-update"),
]
