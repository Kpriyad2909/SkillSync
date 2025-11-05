from django.db import models
from django.conf import settings
from modules.models import Module

class Progress(models.Model):
    learner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    module = models.ForeignKey(Module, on_delete=models.CASCADE)
    completed_percentage = models.FloatField(default=0)

    def __str__(self):
        return f"{self.learner.username} - {self.module.title} ({self.completed_percentage}%)"


