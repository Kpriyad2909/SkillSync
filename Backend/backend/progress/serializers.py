from rest_framework import serializers
from .models import Progress

class ProgressSerializer(serializers.ModelSerializer):
    module_title = serializers.ReadOnlyField(source='module.title')

    class Meta:
        model = Progress
        fields = ['id', 'learner', 'module', 'module_title', 'completed_percentage']
