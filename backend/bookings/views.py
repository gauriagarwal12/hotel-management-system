from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.utils import timezone
from .models import Booking
from .serializers import BookingSerializer
from rooms.models import Room


class BookingViewSet(viewsets.ViewSet):
    def list(self, request):
        try:
            queryset = Booking.objects.select_related('guest', 'room').all().order_by('-created_at')
            status_filter = request.query_params.get('status')
            if status_filter:
                queryset = queryset.filter(status=status_filter)
            serializer = BookingSerializer(queryset, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def create(self, request):
        try:
            serializer = BookingSerializer(data=request.data)
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

            room = serializer.validated_data['room']
            if room.status != 'available':
                return Response({'error': f'Room {room.room_number} is not available'}, status=status.HTTP_400_BAD_REQUEST)

            booking = serializer.save()
            room.status = 'occupied'
            room.save()
            return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def retrieve(self, request, pk=None):
        try:
            booking = Booking.objects.select_related('guest', 'room').get(pk=pk)
            serializer = BookingSerializer(booking)
            return Response(serializer.data)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def update(self, request, pk=None):
        try:
            booking = Booking.objects.get(pk=pk)
            serializer = BookingSerializer(booking, data=request.data, partial=True)
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def destroy(self, request, pk=None):
        try:
            booking = Booking.objects.get(pk=pk)
            if booking.status in ('booked', 'checked_in'):
                booking.room.status = 'available'
                booking.room.save()
            booking.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        try:
            booking = Booking.objects.select_related('room').get(pk=pk)
            if booking.status != 'booked':
                return Response({'error': 'Only booked reservations can be checked in'}, status=status.HTTP_400_BAD_REQUEST)
            booking.status = 'checked_in'
            booking.actual_check_in = timezone.now()
            booking.save()
            return Response(BookingSerializer(booking).data)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['post'])
    def check_out(self, request, pk=None):
        try:
            booking = Booking.objects.select_related('room').get(pk=pk)
            if booking.status != 'checked_in':
                return Response({'error': 'Only checked-in bookings can be checked out'}, status=status.HTTP_400_BAD_REQUEST)
            booking.status = 'checked_out'
            booking.actual_check_out = timezone.now()
            booking.save()

            room = booking.room
            room.status = 'cleaning'
            room.save()
            return Response(BookingSerializer(booking).data)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        try:
            total_rooms = Room.objects.count()
            occupied = Room.objects.filter(status='occupied').count()
            available = Room.objects.filter(status='available').count()
            checked_in_today = Booking.objects.filter(status='checked_in').count()
            return Response({
                'total_rooms': total_rooms,
                'occupied_rooms': occupied,
                'available_rooms': available,
                'active_stays': checked_in_today,
            })
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
