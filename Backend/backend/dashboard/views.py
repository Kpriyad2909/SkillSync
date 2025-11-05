from rest_framework.views import APIView
from rest_framework.response import Response
from users.models import User
from modules.models import Module

class DashboardView(APIView):
    def get(self, request):
        total_users = User.objects.count()
        total_modules = Module.objects.count()
        admins = User.objects.filter(role__iexact="admin")
        mentors = User.objects.filter(role__iexact="mentor")
        learners = User.objects.filter(role__iexact="learner")

        dashboard_data = {
            "total_users": total_users,
            "total_modules": total_modules,
            "total_admins": admins.count(),
            "total_mentors": mentors.count(),
            "total_learners": learners.count(),
            "admins": [
                {"id": a.id, "username": a.username, "email": a.email}
                for a in admins
            ],
            "mentors": [
                {"id": m.id, "username": m.username, "email": m.email}
                for m in mentors
            ],
            "learners": [
                {"id": l.id, "username": l.username, "email": l.email}
                for l in learners
            ],
        }

        return Response({"dashboard_data": dashboard_data})


