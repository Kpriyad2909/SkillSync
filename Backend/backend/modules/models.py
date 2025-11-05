from django.db import models
from users.models import User

class Module(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    mentor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='modules')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class Topic(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='topics')
    title = models.CharField(max_length=100)
    content = models.TextField()
    completed_by = models.ManyToManyField(User, blank=True, related_name='completed_topics')

    def __str__(self):
        return f"{self.module.title} - {self.title}"

class Enrollment(models.Model):
    learner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrollments')
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='enrollments')
    mentor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='mentee_enrollments', null=True)
    date_enrolled = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('learner', 'module')

    def __str__(self):
        return f"{self.learner.username} enrolled in {self.module.title} under {self.mentor.username}"
