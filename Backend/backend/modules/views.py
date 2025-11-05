from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404
from users.models import User
from .models import Module, Enrollment, Topic
from .serializers import ModuleSerializer, EnrollmentSerializer, TopicSerializer
from progress.models import Progress
from notification.models import Notification

class ModuleListCreateView(generics.ListCreateAPIView):
    serializer_class = ModuleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Module.objects.all()
        elif user.role == "mentor":
            return Module.objects.filter(mentor=user)
        elif user.role == "learner":
            return Module.objects.all()
        return Module.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != "mentor":
            raise PermissionDenied("Only mentors can create modules.")
        serializer.save(mentor=user)


class ModuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Module.objects.all()
    serializer_class = ModuleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_update(self, serializer):
        user = self.request.user
        module = self.get_object()
        if user.role != "mentor" or module.mentor != user:
            raise PermissionDenied("Only the assigned mentor can edit this module.")
        serializer.save()

    def perform_destroy(self, instance):
        user = self.request.user
        if user.role != "mentor" or instance.mentor != user:
            raise PermissionDenied("Only the assigned mentor can delete this module.")
        instance.delete()

class EnrollModuleView(generics.CreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        module = get_object_or_404(Module, pk=pk)
        user = request.user

        if user.role != "learner":
            return Response({'error': 'Only learners can enroll.'}, status=status.HTTP_403_FORBIDDEN)

        if Enrollment.objects.filter(learner=user, module=module).exists():
            return Response({'message': 'Already enrolled'}, status=status.HTTP_200_OK)

        assigned_mentor = module.mentor
        Enrollment.objects.create(learner=user, module=module, mentor=assigned_mentor)
        Progress.objects.create(learner=user, module=module, completed_percentage=0.0)

        Notification.objects.create(
            user=user,
            message=f'You have been enrolled in "{module.title}" under mentor {assigned_mentor.username}.'
        )

        return Response({'message': 'Enrolled successfully'}, status=status.HTTP_201_CREATED)

class TopicListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, module_id):
        topics = Topic.objects.filter(module_id=module_id)
        serializer = TopicSerializer(topics, many=True)
        return Response(serializer.data)

    def post(self, request, module_id):
        module = get_object_or_404(Module, id=module_id)
        if request.user.role != 'mentor' or module.mentor != request.user:
            raise PermissionDenied("Only the assigned mentor can add topics.")

        serializer = TopicSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(module=module)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TopicDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        if request.user.role != "mentor" or topic.module.mentor != request.user:
            raise PermissionDenied("Only the assigned mentor can edit topics.")

        serializer = TopicSerializer(topic, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, topic_id):
        topic = get_object_or_404(Topic, id=topic_id)
        if request.user.role != "mentor" or topic.module.mentor != request.user:
            raise PermissionDenied("Only the assigned mentor can delete topics.")
        topic.delete()
        return Response({'message': 'Topic deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
