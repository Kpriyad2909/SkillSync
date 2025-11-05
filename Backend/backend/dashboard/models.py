from django.db import models
from users.models import User
from modules.models import Module, Enrollment
from progress.models import Progress
from notification.models import Notification

class DashboardData(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='dashboard_data')
    total_modules = models.IntegerField(default=0)
    completed_modules = models.IntegerField(default=0)
    total_notifications = models.IntegerField(default=0)
    role = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return f"{self.user.username}'s Dashboard"

