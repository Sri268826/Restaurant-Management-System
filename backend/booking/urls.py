from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views
from .auth_views import CustomTokenObtainPairView

urlpatterns = [
    # Auth
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Customer APIs
    path('tables/available/', views.AvailableTablesView.as_view(), name='available-tables'),
    path('bookings/create/', views.CreateBookingView.as_view(), name='create-booking'),
    path('bookings/my/', views.MyBookingsView.as_view(), name='my-bookings'),
    path('bookings/<str:booking_id>/', views.BookingDetailView.as_view(), name='booking-detail'),
    path('bookings/<str:booking_id>/cancel/', views.CancelBookingView.as_view(), name='cancel-booking'),
    
    # Admin APIs
    path('admin/bookings/', views.AdminBookingsView.as_view(), name='admin-bookings'),
    path('admin/tables/', views.AdminTablesView.as_view(), name='admin-tables'),
    path('admin/orders/', views.AdminOrdersView.as_view(), name='admin-orders'),
    path('admin/monthly-stats/', views.AdminMonthlyStatsView.as_view(), name='admin-monthly-stats'),

    # Menu APIs
    path('menu/categories/', views.MenuCategoryListView.as_view(), name='menu-categories'),
    path('menu/items/', views.MenuItemListView.as_view(), name='menu-items'),
    path('menu/items/<int:pk>/', views.MenuItemDetailView.as_view(), name='menu-item-detail'),

    # Order APIs
    path('orders/checkin/', views.CreateCheckInOrderView.as_view(), name='create-checkin-order'),
    path('orders/<str:booking_id>/', views.BookingOrdersView.as_view(), name='booking-orders'),

    # Checkin & Checkout
    path('bookings/<str:booking_id>/checkin/', views.BookingCheckInView.as_view(), name='booking-checkin'),
    path('bookings/<str:booking_id>/checkout/', views.BookingCheckoutView.as_view(), name='booking-checkout'),
    path('bookings/<str:booking_id>/extend/', views.ExtendBookingView.as_view(), name='booking-extend'),
    path('bookings/<str:booking_id>/call-waiter/', views.CreateWaiterCallView.as_view(), name='booking-call-waiter'),
    path('menu/items/<int:pk>/toggle/', views.ToggleMenuItemAvailabilityView.as_view(), name='menu-item-toggle'),
    path('admin/waiter-calls/active/', views.AdminActiveWaiterCallsView.as_view(), name='admin-active-waiter-calls'),
    path('admin/waiter-calls/<int:pk>/resolve/', views.ResolveWaiterCallView.as_view(), name='resolve-waiter-call'),
    path('admin/tables/<int:table_id>/history/', views.TableHistoryView.as_view(), name='table-history'),
]
