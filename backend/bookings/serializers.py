from rest_framework import serializers
from .models import Booking

class BookingSerializer(serializers.ModelSerializer):
    guest_name = serializers.CharField(source='guest.full_name', read_only=True)
    room_number = serializers.CharField(source='room.room_number', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'guest', 'guest_name', 'room', 'room_number',
            'check_in_date', 'check_out_date', 'actual_check_in', 'actual_check_out',
            'status', 'total_amount', 'notes', 'created_at',
        ]
        read_only_fields = ['created_at', 'actual_check_in', 'actual_check_out']

    def validate(self, data):
        check_in = data.get('check_in_date', getattr(self.instance, 'check_in_date', None))
        check_out = data.get('check_out_date', getattr(self.instance, 'check_out_date', None))
        if check_in and check_out and check_out <= check_in:
            raise serializers.ValidationError('Check-out date must be after check-in date.')
        return data
