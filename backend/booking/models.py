from django.db import models
from django.contrib.auth.models import User
import datetime

class Table(models.Model):
    table_number = models.IntegerField(unique=True)
    capacity = models.IntegerField(default=4)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Table {self.table_number}"

class Booking(models.Model):
    TIME_SLOTS = [
        ('10:00-12:00', '10:00 AM - 12:00 PM'),
        ('12:00-14:00', '12:00 PM - 02:00 PM'),
        ('14:00-16:00', '02:00 PM - 04:00 PM'),
        ('16:00-18:00', '04:00 PM - 06:00 PM'),
        ('18:00-20:00', '06:00 PM - 08:00 PM'),
        ('20:00-22:00', '08:00 PM - 10:00 PM'),
    ]

    STATUS_CHOICES = [
        ('Booked', 'Booked'),
        ('Checked-In', 'Checked-In'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    booking_id = models.CharField(max_length=20, unique=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    table = models.ForeignKey(Table, on_delete=models.CASCADE, related_name='bookings')
    booking_date = models.DateField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    guests = models.IntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Booked')
    special_request = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.booking_id:
            date_str = datetime.date.today().strftime('%Y%m%d')
            # Find the latest booking for today to increment sequence
            latest_booking = Booking.objects.filter(booking_id__startswith=f'HB{date_str}').order_by('booking_id').last()
            if latest_booking:
                seq = int(latest_booking.booking_id[-4:]) + 1
            else:
                seq = 1
            self.booking_id = f'HB{date_str}{seq:04d}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.booking_id} - {self.user.username}"

class MenuCategory(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name

class MenuItem(models.Model):
    category = models.ForeignKey(MenuCategory, on_delete=models.CASCADE, related_name='items')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    image = models.ImageField(upload_to='menu_images/', blank=True, null=True)
    is_available = models.BooleanField(default=True)
    is_veg = models.BooleanField(default=True)

    def __str__(self):
        return self.name

class Order(models.Model):
    ORDER_TYPES = [
        ('preorder', 'Pre-Order'),
        ('checkin', 'Check-In Order')
    ]
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Preparing', 'Preparing'),
        ('Served', 'Served')
    ]
    
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='orders')
    order_type = models.CharField(max_length=20, choices=ORDER_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} for Booking {self.booking.booking_id}"

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=8, decimal_places=2) # Price at the time of order
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)

    def save(self, *args, **kwargs):
        self.subtotal = self.price * self.quantity
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name}"

class WaiterCall(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='waiter_calls')
    created_at = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"Waiter Call for Table {self.booking.table.table_number}"
