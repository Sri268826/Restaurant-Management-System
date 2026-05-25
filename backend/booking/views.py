from rest_framework import status, generics, permissions
import datetime
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.conf import settings
from .models import Table, Booking, MenuCategory, MenuItem, Order, OrderItem, WaiterCall
from .serializers import (
    UserSerializer, TableSerializer, BookingSerializer,
    MenuCategorySerializer, MenuItemSerializer, OrderSerializer, WaiterCallSerializer
)
from django.db.models import Q

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = UserSerializer

class AvailableTablesView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        date = request.query_params.get('date')
        start_time = request.query_params.get('start_time')
        end_time = request.query_params.get('end_time')

        if not date or not start_time or not end_time:
            return Response({"error": "Please provide date, start_time, and end_time"}, status=status.HTTP_400_BAD_REQUEST)

        # Get all active tables
        all_tables = Table.objects.filter(is_active=True)
        
        # Get tables booked for this date and time
        booked_tables = Booking.objects.filter(
            booking_date=date, 
            start_time__lt=end_time,
            end_time__gt=start_time
        ).exclude(status='Cancelled').values_list('table_id', flat=True)

        available_tables = all_tables.exclude(id__in=booked_tables)
        
        serializer = TableSerializer(available_tables, many=True)
        return Response(serializer.data)

class CreateBookingView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        date = request.data.get('booking_date')
        start_time = request.data.get('start_time')
        end_time = request.data.get('end_time')
        guests = request.data.get('guests')
        special_request = request.data.get('special_request', '')
        preorder_items = request.data.get('preorder_items', []) # format: [{'menu_item_id': 1, 'quantity': 2}]
        table_id = request.data.get('table_id')

        if not all([date, start_time, end_time, guests]):
            return Response({"error": "Missing required fields"}, status=status.HTTP_400_BAD_REQUEST)

        if start_time >= end_time:
            return Response({"error": "End time must be after start time"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            guests = int(guests)
            if guests < 1 or guests > 4:
                return Response({"error": "Guests must be between 1 and 4"}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError:
            return Response({"error": "Invalid guests count"}, status=status.HTTP_400_BAD_REQUEST)

        # Algorithm to find table
        all_tables = Table.objects.filter(is_active=True).order_by('table_number')
        booked_tables = Booking.objects.filter(
            booking_date=date, 
            start_time__lt=end_time,
            end_time__gt=start_time
        ).exclude(status='Cancelled').values_list('table_id', flat=True)

        available_tables = all_tables.exclude(id__in=booked_tables)

        if table_id:
            try:
                assigned_table = available_tables.get(id=table_id)
            except Table.DoesNotExist:
                return Response({"error": "Selected table is not available."}, status=status.HTTP_400_BAD_REQUEST)
        else:
            if not available_tables.exists():
                return Response({"error": "No tables available."}, status=status.HTTP_400_BAD_REQUEST)
            # Assign the first available table
            assigned_table = available_tables.first()

        booking = Booking.objects.create(
            user=request.user,
            table=assigned_table,
            booking_date=date,
            start_time=start_time,
            end_time=end_time,
            guests=guests,
            special_request=special_request
        )
        
        # Handle Preorders
        total_amount = 0
        if preorder_items and len(preorder_items) > 0:
            order = Order.objects.create(
                booking=booking,
                order_type='preorder',
                status='Pending'
            )
            for item in preorder_items:
                try:
                    menu_item = MenuItem.objects.get(id=item['menu_item_id'], is_available=True)
                    qty = int(item['quantity'])
                    OrderItem.objects.create(
                        order=order,
                        menu_item=menu_item,
                        quantity=qty,
                        price=menu_item.price
                    )
                    total_amount += (menu_item.price * qty)
                except (MenuItem.DoesNotExist, ValueError):
                    pass # ignore invalid items for now
            order.total_amount = total_amount
            order.save()

        # Send Confirmation Email
        if request.user.email:
            preorder_text = f"Pre-order Total: ${total_amount}" if total_amount > 0 else "No pre-orders"
            email_body = f"""
            Hello {request.user.username},

            Your booking is confirmed!
            
            Booking ID: {booking.booking_id}
            Date: {booking.booking_date}
            Time: {booking.start_time} - {booking.end_time}
            Table Assigned: Table {assigned_table.table_number}
            Guests: {guests}
            Special Request: {special_request or 'None'}
            
            {preorder_text}
            
            Thank you for booking with Luxe Dine!
            """
            try:
                send_mail(
                    subject="Booking Confirmation - Luxe Dine",
                    message=email_body,
                    from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@luxedine.com'),
                    recipient_list=[request.user.email],
                    fail_silently=True,
                )
            except Exception as e:
                print("Failed to send email:", e)

        serializer = BookingSerializer(booking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class MyBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user).order_by('-created_at')

class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = 'booking_id'

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

class CancelBookingView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def delete(self, request, booking_id):
        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
            if booking.status == 'Cancelled':
                return Response({"error": "Booking is already cancelled"}, status=status.HTTP_400_BAD_REQUEST)
            booking.status = 'Cancelled'
            booking.save()
            return Response({"message": "Booking cancelled successfully"}, status=status.HTTP_200_OK)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)

# Admin APIs
class AdminIsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)

class AdminBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)
    
    def get_queryset(self):
        queryset = Booking.objects.all().order_by('-created_at')
        
        # Filtering and searching
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
            
        table_param = self.request.query_params.get('table')
        if table_param:
            queryset = queryset.filter(table__table_number=table_param)
            
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(user__username__icontains=search) |
                Q(booking_date__icontains=search) |
                Q(booking_id__icontains=search)
            )
            
        return queryset

class AdminTablesView(generics.ListCreateAPIView):
    queryset = Table.objects.all().order_by('table_number')
    serializer_class = TableSerializer
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

import calendar
class AdminMonthlyStatsView(APIView):
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def get(self, request):
        today = datetime.date.today()
        start_date = today.replace(day=1)
        _, num_days = calendar.monthrange(today.year, today.month)
        end_date = today.replace(day=num_days)

        bookings = Booking.objects.filter(booking_date__gte=start_date, booking_date__lte=end_date)
        orders = Order.objects.filter(created_at__date__gte=start_date, created_at__date__lte=end_date)

        stats_dict = {}
        for d in range(1, num_days + 1):
            date_str = today.replace(day=d).strftime('%Y-%m-%d')
            stats_dict[date_str] = {'date': f"{today.month}/{d}", 'revenue': 0, 'bookings': 0}

        for b in bookings:
            d_str = b.booking_date.strftime('%Y-%m-%d')
            if d_str in stats_dict:
                stats_dict[d_str]['bookings'] += 1

        for o in orders:
            d_str = o.created_at.date().strftime('%Y-%m-%d')
            if d_str in stats_dict:
                stats_dict[d_str]['revenue'] += float(o.total_amount)

        data = list(stats_dict.values())
        return Response(data)

# --- New Restaurant Features ---

class MenuCategoryListView(generics.ListAPIView):
    queryset = MenuCategory.objects.all()
    serializer_class = MenuCategorySerializer
    permission_classes = (permissions.AllowAny,)

class MenuItemListView(generics.ListCreateAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    
    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated(), AdminIsAdminUser()]
        return [permissions.AllowAny()]
    
    def get_queryset(self):
        # Allow filtering by availability
        queryset = super().get_queryset()
        if self.request.query_params.get('available') == 'true':
            queryset = queryset.filter(is_available=True)
        return queryset

class MenuItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    
    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated(), AdminIsAdminUser()]
        return [permissions.AllowAny()]

class BookingCheckInView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
            if booking.status != 'Booked':
                return Response({"error": f"Cannot check in. Current status: {booking.status}"}, status=status.HTTP_400_BAD_REQUEST)
            
            # Additional check: only allow check-in on the booking date
            if booking.booking_date != datetime.date.today():
                return Response({"error": "Check-in is only allowed on the day of the booking."}, status=status.HTTP_400_BAD_REQUEST)

            booking.status = 'Checked-In'
            booking.save()
            return Response({"message": "Successfully checked in."}, status=status.HTTP_200_OK)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)

class BookingCheckoutView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
            if booking.status != 'Checked-In':
                return Response({"error": f"Cannot checkout. Current status: {booking.status}"}, status=status.HTTP_400_BAD_REQUEST)
            
            # Calculate total bill
            orders = Order.objects.filter(booking=booking)
            total_bill = sum(order.total_amount for order in orders)

            booking.status = 'Completed'
            booking.save()
            
            # Optionally mark all pending/preparing orders as Served
            orders.update(status='Served')

            return Response({
                "message": "Successfully checked out.",
                "total_bill": total_bill
            }, status=status.HTTP_200_OK)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)

class CreateCheckInOrderView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        booking_id = request.data.get('booking_id')
        items = request.data.get('items', [])
        
        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
            if booking.status != 'Checked-In':
                return Response({"error": "You must be checked in to place an order."}, status=status.HTTP_400_BAD_REQUEST)
            
            if not items:
                return Response({"error": "No items provided."}, status=status.HTTP_400_BAD_REQUEST)
                
            order = Order.objects.create(
                booking=booking,
                order_type='checkin',
                status='Pending'
            )
            
            total_amount = 0
            for item in items:
                try:
                    menu_item = MenuItem.objects.get(id=item['menu_item_id'], is_available=True)
                    qty = int(item['quantity'])
                    OrderItem.objects.create(
                        order=order,
                        menu_item=menu_item,
                        quantity=qty,
                        price=menu_item.price
                    )
                    total_amount += (menu_item.price * qty)
                except (MenuItem.DoesNotExist, ValueError):
                    pass
            
            order.total_amount = total_amount
            order.save()
            
            return Response({"message": "Order placed successfully", "total": total_amount}, status=status.HTTP_201_CREATED)
            
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)

class BookingOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        booking_id = self.kwargs['booking_id']
        return Order.objects.filter(booking__booking_id=booking_id, booking__user=self.request.user)

class AdminOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def get_queryset(self):
        queryset = Order.objects.all().order_by('-created_at')
        status_param = self.request.query_params.get('status')
        table_param = self.request.query_params.get('table')
        
        if status_param:
            queryset = queryset.filter(status=status_param)
        if table_param:
            queryset = queryset.filter(booking__table__table_number=table_param)
            
        return queryset

class ExtendBookingView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, booking_id):
        new_end_time = request.data.get('new_end_time')
        if not new_end_time:
            return Response({"error": "Please provide a new end time."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)

        if booking.status != 'Checked-In':
            return Response({"error": "Only checked-in bookings can be extended."}, status=status.HTTP_400_BAD_REQUEST)

        # Check if the table is available until the new end time
        is_booked = Booking.objects.filter(
            table=booking.table,
            booking_date=booking.booking_date,
            start_time__lt=new_end_time,
            end_time__gt=booking.end_time
        ).exclude(status='Cancelled').exclude(id=booking.id).exists()

        if is_booked:
            return Response({"error": "Table is not available for the requested time extension."}, status=status.HTTP_400_BAD_REQUEST)

        # Extend the current booking
        booking.end_time = new_end_time
        booking.save()

        serializer = BookingSerializer(booking)
        return Response({
            "message": "Booking extended successfully.",
            "booking": serializer.data
        }, status=status.HTTP_200_OK)

class ToggleMenuItemAvailabilityView(APIView):
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def patch(self, request, pk):
        try:
            item = MenuItem.objects.get(pk=pk)
            item.is_available = not item.is_available
            item.save()
            return Response({"message": "Menu item availability toggled.", "is_available": item.is_available}, status=status.HTTP_200_OK)
        except MenuItem.DoesNotExist:
            return Response({"error": "Menu item not found."}, status=status.HTTP_404_NOT_FOUND)

class CreateWaiterCallView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(booking_id=booking_id, user=request.user)
            if booking.status != 'Checked-In':
                return Response({"error": "Only checked-in guests can call a waiter."}, status=status.HTTP_400_BAD_REQUEST)
            
            if WaiterCall.objects.filter(booking=booking, is_resolved=False).exists():
                return Response({"error": "A waiter has already been called and is on the way."}, status=status.HTTP_400_BAD_REQUEST)
                
            WaiterCall.objects.create(booking=booking)
            return Response({"message": "Waiter has been called."}, status=status.HTTP_201_CREATED)
        except Booking.DoesNotExist:
            return Response({"error": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)

class ResolveWaiterCallView(APIView):
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def post(self, request, pk):
        try:
            call = WaiterCall.objects.get(pk=pk)
            call.is_resolved = True
            call.save()
            return Response({"message": "Waiter call resolved."}, status=status.HTTP_200_OK)
        except WaiterCall.DoesNotExist:
            return Response({"error": "Waiter call not found."}, status=status.HTTP_404_NOT_FOUND)

class AdminActiveWaiterCallsView(APIView):
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def get(self, request):
        calls = WaiterCall.objects.filter(is_resolved=False).order_by('-created_at')
        serializer = WaiterCallSerializer(calls, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class TableHistoryView(APIView):
    permission_classes = (permissions.IsAuthenticated, AdminIsAdminUser)

    def get(self, request, table_id):
        try:
            table = Table.objects.get(id=table_id)
        except Table.DoesNotExist:
            return Response({"error": "Table not found."}, status=status.HTTP_404_NOT_FOUND)
            
        today = datetime.date.today()
        active_booking = Booking.objects.filter(
            table=table, 
            booking_date=today,
            status__in=['Booked', 'Checked-In']
        ).first()

        data = {
            "table_number": table.table_number,
            "capacity": table.capacity,
            "active_booking": None,
            "orders": [],
            "waiter_calls": []
        }

        if active_booking:
            data['active_booking'] = BookingSerializer(active_booking).data
            
            orders = Order.objects.filter(booking=active_booking).order_by('-created_at')
            data['orders'] = OrderSerializer(orders, many=True).data
            
            calls = WaiterCall.objects.filter(booking=active_booking, is_resolved=False)
            data['waiter_calls'] = WaiterCallSerializer(calls, many=True).data

        return Response(data, status=status.HTTP_200_OK)
