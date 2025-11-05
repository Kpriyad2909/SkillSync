from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('mentor', 'Mentor'),
        ('learner','Learner')
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='learner')