from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserSerializer
from rest_framework.permissions import IsAdminUser
from users.models import User

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'message': 'User registered successfully',
            'user': RegisterSerializer(user).data
        }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
def LoginView(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)
    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        })
    else:
        return Response({'error': 'Invalid username or password'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user(request):
    user = request.user
    return Response({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role
    })

class MentorListView(generics.ListAPIView):
    queryset = User.objects.filter(role='mentor')
    serializer_class = None 

    def list(self, request, *args, **kwargs):
        mentors = self.get_queryset().values('id', 'username', 'email')
        return Response(mentors)

class LearnerListView(generics.ListAPIView):
    queryset = User.objects.filter(role='learner')
    serializer_class = None

    def list(self, request, *args, **kwargs):
        learners = self.get_queryset().values('id', 'username', 'email')
        return Response(learners)

@api_view(['PUT'])
@permission_classes([IsAdminUser])
def update_user_role(request, pk):
    try:
        user = User.objects.get(pk=pk)
        new_role = request.data.get("role")
        if new_role not in ["admin", "mentor", "learner"]:
            return Response({"error": "Invalid role"}, status=400)
        user.role = new_role
        user.save()
        return Response({"message": f"Role updated to {new_role} successfully"})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)