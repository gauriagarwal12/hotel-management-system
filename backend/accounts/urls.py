from django.urls import path
from .views import RegisterView, GuestLoginView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('guest-login/', GuestLoginView.as_view(), name='guest_login'),
]
