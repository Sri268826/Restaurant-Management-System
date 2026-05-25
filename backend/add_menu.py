import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hotel_booking.settings')
django.setup()

from booking.models import MenuCategory, MenuItem

# Add Categories
cat_starters, _ = MenuCategory.objects.get_or_create(name="Starters", description="Appetizers to start your meal")
cat_mains, _ = MenuCategory.objects.get_or_create(name="Main Course", description="Delicious main dishes")
cat_drinks, _ = MenuCategory.objects.get_or_create(name="Beverages", description="Refreshing drinks")

# Add Items - Starters
MenuItem.objects.get_or_create(
    category=cat_starters, name="Garlic Bread",
    defaults={'description': "Toasted bread with garlic butter and herbs.", 'price': 199.00}
)
MenuItem.objects.get_or_create(
    category=cat_starters, name="Paneer Tikka",
    defaults={'description': "Grilled cottage cheese marinated in spices.", 'price': 299.00}
)
MenuItem.objects.get_or_create(
    category=cat_starters, name="Crispy Corn",
    defaults={'description': "Fried sweet corn kernels tossed with spices.", 'price': 249.00}
)

# Add Items - Main Course
MenuItem.objects.update_or_create(
    category=cat_mains, name="Grilled Salmon",
    defaults={'description': "Fresh Atlantic salmon with asparagus.", 'price': 899.00, 'is_veg': False}
)
MenuItem.objects.update_or_create(
    category=cat_mains, name="Butter Chicken",
    defaults={'description': "Classic creamy tomato curry with tender chicken pieces.", 'price': 499.00, 'is_veg': False}
)
MenuItem.objects.update_or_create(
    category=cat_mains, name="Chicken Biryani",
    defaults={'description': "Aromatic basmati rice cooked with spiced chicken.", 'price': 549.00, 'is_veg': False}
)
MenuItem.objects.update_or_create(
    category=cat_mains, name="Dal Makhani",
    defaults={'description': "Slow-cooked black lentils in creamy butter.", 'price': 349.00, 'is_veg': True}
)
MenuItem.objects.update_or_create(
    category=cat_mains, name="Palak Paneer",
    defaults={'description': "Cottage cheese cubes in a thick paste made from pureed spinach.", 'price': 399.00, 'is_veg': True}
)

# Add Items - Beverages
MenuItem.objects.get_or_create(
    category=cat_drinks, name="Lemonade",
    defaults={'description': "Freshly squeezed lemonade.", 'price': 149.00}
)
MenuItem.objects.get_or_create(
    category=cat_drinks, name="Mango Lassi",
    defaults={'description': "Sweet yogurt-based mango drink.", 'price': 199.00}
)
MenuItem.objects.get_or_create(
    category=cat_drinks, name="Masala Chai",
    defaults={'description': "Aromatic spiced Indian tea.", 'price': 99.00}
)

print("Menu initialized with expanded items.")
