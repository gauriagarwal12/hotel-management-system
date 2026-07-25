from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.core.exceptions import ValidationError
from django.db.models import ProtectedError
from .models import Room, RoomType
from .serializers import RoomSerializer, RoomTypeSerializer


class RoomTypeViewSet(viewsets.ViewSet):
    def list(self, request):
        try:
            queryset = RoomType.objects.all()
            if not queryset.exists():
                default_types = [
                    {'name': 'Standard Room', 'description': 'Comfortable single/double bed room', 'base_price': 1500.00, 'capacity': 2},
                    {'name': 'Deluxe Room', 'description': 'Spacious room with modern amenities & balcony', 'base_price': 3000.00, 'capacity': 2},
                    {'name': 'Executive Suite', 'description': 'Premium suite with living area and king bed', 'base_price': 5000.00, 'capacity': 4},
                ]
                for item in default_types:
                    RoomType.objects.create(**item)
                queryset = RoomType.objects.all()
            serializer = RoomTypeSerializer(queryset, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def create(self, request):
        try:
            serializer = RoomTypeSerializer(data=request.data)
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def retrieve(self, request, pk=None):
        try:
            room_type = RoomType.objects.get(pk=pk)
            serializer = RoomTypeSerializer(room_type)
            return Response(serializer.data)
        except RoomType.DoesNotExist:
            return Response({'error': 'Room type not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def update(self, request, pk=None):
        try:
            room_type = RoomType.objects.get(pk=pk)
            serializer = RoomTypeSerializer(room_type, data=request.data, partial=True)
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data)
        except RoomType.DoesNotExist:
            return Response({'error': 'Room type not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def destroy(self, request, pk=None):
        try:
            room_type = RoomType.objects.get(pk=pk)
            room_type.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except RoomType.DoesNotExist:
            return Response({'error': 'Room type not found'}, status=status.HTTP_404_NOT_FOUND)
        except ProtectedError:
            return Response({'error': 'Cannot delete: rooms exist under this type'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RoomViewSet(viewsets.ViewSet):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def list(self, request):
        try:
            queryset = Room.objects.select_related('room_type').all()
            status_filter = request.query_params.get('status')
            if status_filter:
                queryset = queryset.filter(status=status_filter)
            serializer = RoomSerializer(queryset, many=True, context={'request': request})
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def create(self, request):
        try:
            serializer = RoomSerializer(data=request.data, context={'request': request})
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def retrieve(self, request, pk=None):
        try:
            room = Room.objects.select_related('room_type').get(pk=pk)
            serializer = RoomSerializer(room, context={'request': request})
            return Response(serializer.data)
        except Room.DoesNotExist:
            return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def update(self, request, pk=None):
        try:
            room = Room.objects.get(pk=pk)
            serializer = RoomSerializer(room, data=request.data, partial=True, context={'request': request})
            if not serializer.is_valid():
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data)
        except Room.DoesNotExist:
            return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def destroy(self, request, pk=None):
        try:
            room = Room.objects.get(pk=pk)
            room.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Room.DoesNotExist:
            return Response({'error': 'Room not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'])
    def available(self, request):
        try:
            queryset = Room.objects.select_related('room_type').filter(status='available')
            serializer = RoomSerializer(queryset, many=True, context={'request': request})
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
