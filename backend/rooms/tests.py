from django.test import TestCase
from rooms.models import Room, RoomType

class RoomModelTest(TestCase):
    def setUp(self):
        self.room_type = RoomType.objects.create(
            name="Deluxe Suite",
            description="Luxury suite with ocean view",
            base_price=250.00,
            capacity=2
        )

    def test_room_type_creation(self):
        self.assertEqual(str(self.room_type), "Deluxe Suite")
        self.assertEqual(self.room_type.base_price, 250.00)

    def test_room_creation(self):
        room = Room.objects.create(
            room_number="101",
            room_type=self.room_type,
            floor=1,
            status="available"
        )
        self.assertEqual(str(room), "Room 101 (Deluxe Suite)")
        self.assertEqual(room.status, "available")
        self.assertEqual(self.room_type.rooms.count(), 1)

    def test_room_str_without_room_type(self):
        room = Room(room_number="102")
        self.assertEqual(str(room), "Room 102")
