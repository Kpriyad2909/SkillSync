from django.urls import path
from .views import NotificationListView, NotificationUpdateView

urlpatterns = [
    path('', NotificationListView.as_view(), name='notifications'),
    path('update/', NotificationUpdateView.as_view(), name='notifications-update'),
]
