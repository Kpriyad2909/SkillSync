from django.db.models.signals import post_save
from django.dispatch import receiver
from modules.models import Module, Topic, Enrollment
from progress.models import Progress
from .models import Notification

@receiver(post_save, sender=Enrollment)
def notify_mentor_on_enroll(sender, instance, created, **kwargs):
    if created:
        Notification.objects.create(
            user=instance.module.mentor,
            message=f"{instance.learner.username} enrolled in '{instance.module.title}'"
        )

@receiver(post_save, sender=Progress)
def notify_mentor_on_progress(sender, instance, **kwargs):
    if instance.completed_percentage >= 100:
        Notification.objects.create(
            user=instance.module.mentor,
            message=f"{instance.learner.username} completed module '{instance.module.title}'"
        )

@receiver(post_save, sender=Module)
def notify_learners_on_module_update(sender, instance, created, **kwargs):
    if not created:
        for enrollment in instance.enrollments.all():
            Notification.objects.create(
                user=enrollment.learner,
                message=f"Module '{instance.title}' was updated by mentor"
            )
