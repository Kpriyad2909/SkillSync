from rest_framework import serializers
from .models import DashboardData
from modules.models import Module, Enrollment
from progress.models import Progress
from notification.models import Notification

class DashboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = DashboardData
        fields = '__all__'

    def to_representation(self, instance):
        user = instance.user
        data = super().to_representation(instance)

        if user.role == 'mentor':
            data['modules_created'] = Module.objects.filter(mentor=user).count()
            data['learners_enrolled'] = Enrollment.objects.filter(module__mentor=user).count()
            data['notifications'] = Notification.objects.filter(user=user).count()

        elif user.role == 'learner':
            enrolled = Enrollment.objects.filter(learner=user)
            completed = Progress.objects.filter(learner=user, completed=True).count()
            data['modules_enrolled'] = enrolled.count()
            data['modules_completed'] = completed
            data['notifications'] = Notification.objects.filter(user=user).count()

        elif user.role == 'admin':
            data['total_users'] = user.__class__.objects.count()
            data['total_modules'] = Module.objects.count()
            data['total_enrollments'] = Enrollment.objects.count()
            data['notifications'] = Notification.objects.count()

        return data
