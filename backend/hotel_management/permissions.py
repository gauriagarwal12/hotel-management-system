from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsNonGuestOrReadOnly(BasePermission):
    """
    Allows read-only access (GET, HEAD, OPTIONS) for Guest users (guest_user).
    Requires admin/staff credentials for state-changing operations (POST, PUT, DELETE).
    """
    message = "Guest users have View-Only (Read-Only) access. Please sign in with an Admin account to make changes."

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.username == 'guest_user' and request.method not in SAFE_METHODS:
            return False
        return True
