from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Table, Booking, MenuCategory, MenuItem, Order, OrderItem

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'is_staff')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user

class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = '__all__'

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add custom claims
        token['username'] = user.username
        token['is_staff'] = user.is_staff
        return token

class BookingSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    table = TableSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ('booking_id', 'status', 'user', 'table')

class MenuCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuCategory
        fields = '__all__'

class MenuItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = MenuItem
        fields = '__all__'

class OrderItemSerializer(serializers.ModelSerializer):
    menu_item = MenuItemSerializer(read_only=True)
    menu_item_id = serializers.PrimaryKeyRelatedField(
        queryset=MenuItem.objects.all(), source='menu_item', write_only=True
    )

    class Meta:
        model = OrderItem
        fields = '__all__'
        read_only_fields = ('order', 'subtotal', 'price')

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    booking_id_str = serializers.CharField(source='booking.booking_id', read_only=True)
    table_number = serializers.IntegerField(source='booking.table.table_number', read_only=True)

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ('booking', 'total_amount', 'status')

from .models import WaiterCall

class WaiterCallSerializer(serializers.ModelSerializer):
    booking_id = serializers.CharField(source='booking.booking_id', read_only=True)
    table_number = serializers.IntegerField(source='booking.table.table_number', read_only=True)
    table_id = serializers.IntegerField(source='booking.table.id', read_only=True)

    class Meta:
        model = WaiterCall
        fields = '__all__'
