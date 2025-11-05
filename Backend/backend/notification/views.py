from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import Notification
from .serializers import NotificationSerializer

class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')

class NotificationUpdateView(generics.UpdateAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    def update(self, request, *args, **kwargs):
        data = request.data
        if isinstance(data, list):
            for n in data:
                Notification.objects.filter(id=n['id'], user=request.user).update(is_read=n.get('is_read', False))
            return Response({"detail": "Notifications updated"}, status=200)
        return Response({"detail": "Invalid data"}, status=400)
