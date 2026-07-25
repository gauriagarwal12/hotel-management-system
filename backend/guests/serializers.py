from rest_framework import serializers
from .models import Guest

class GuestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guest
        fields = ['id', 'full_name', 'email', 'phone', 'id_proof_type', 'id_proof_number', 'address', 'created_at']
        read_only_fields = ['created_at']
