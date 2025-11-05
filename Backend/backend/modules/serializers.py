from rest_framework import serializers
from .models import Module, Enrollment, Topic

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ['id', 'title', 'content', 'module']
        extra_kwargs = {'module': {'read_only': True}}

class ModuleSerializer(serializers.ModelSerializer):
    mentor_name = serializers.CharField(source='mentor.username', read_only=True)
    learners = serializers.SerializerMethodField()
    learner_count = serializers.SerializerMethodField()
    topics = TopicSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ['id', 'title', 'description', 'mentor_name', 'learners', 'learner_count', 'topics']

    def get_learners(self, obj):
        enrollments = Enrollment.objects.filter(module=obj)
        return [enrollment.learner.username for enrollment in enrollments]

    def get_learner_count(self, obj):
        return Enrollment.objects.filter(module=obj).count()


class EnrollmentSerializer(serializers.ModelSerializer):
    learner = serializers.ReadOnlyField(source='learner.username')
    module = serializers.ReadOnlyField(source='module.title')

    class Meta:
        model = Enrollment
        fields = ['id', 'learner', 'module', 'date_enrolled']
