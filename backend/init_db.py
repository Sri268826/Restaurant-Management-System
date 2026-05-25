import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hotel_booking.settings')
django.setup()

from django.contrib.auth.models import User
from booking.models import Table

# Create Admin User
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    print("Admin user created (admin / admin123)")

# Create 20 Tables
for i in range(1, 21):
    Table.objects.get_or_create(table_number=i, defaults={'capacity': 4, 'is_active': True})

print("20 tables initialized.")
