from django.urls import path
from .views import (ModuleListCreateView,ModuleDetailView,EnrollModuleView,TopicListCreateView,TopicDetailView)

urlpatterns = [
    path('', ModuleListCreateView.as_view(), name='module-list'),
    path('<int:pk>/', ModuleDetailView.as_view(), name='module-detail'),
    path('<int:pk>/enroll/', EnrollModuleView.as_view(), name='module-enroll'),

    path('<int:module_id>/topics/', TopicListCreateView.as_view(), name='topic-list-create'),
    path('topics/<int:topic_id>/', TopicDetailView.as_view(), name='topic-detail'),
]
