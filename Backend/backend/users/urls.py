from django.urls import path
from .views import RegisterView, LoginView, get_user, MentorListView, LearnerListView,update_user_role

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView, name='login'),  
    path('user/', get_user, name='get_user'),
    path('mentors/', MentorListView.as_view(), name='mentor_list'),
    path('learners/', LearnerListView.as_view(), name='learner_list'),
     path('update-role/<int:pk>/', update_user_role, name='update_user_role'),
]







