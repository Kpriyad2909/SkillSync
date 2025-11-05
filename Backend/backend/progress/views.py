from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Progress
from .serializers import ProgressSerializer
from django.shortcuts import get_object_or_404

class ProgressListView(generics.ListAPIView):
    serializer_class = ProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "learner":
            return Progress.objects.filter(learner=user)
        return Progress.objects.all()


class ProgressUpdateView(generics.UpdateAPIView):
    serializer_class = ProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, module_id):
        user = request.user
        progress = get_object_or_404(Progress, module_id=module_id, learner=user)
        completed_percentage = request.data.get("completed_percentage")

        if completed_percentage is None:
            return Response({"error": "completed_percentage is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            completed_percentage = float(completed_percentage)
            if completed_percentage < 0 or completed_percentage > 100:
                return Response({"error": "Percentage must be 0-100"}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError:
            return Response({"error": "Invalid percentage value"}, status=status.HTTP_400_BAD_REQUEST)

        progress.completed_percentage = completed_percentage
        progress.save()
        return Response({"completed_percentage": progress.completed_percentage}, status=status.HTTP_200_OK)
