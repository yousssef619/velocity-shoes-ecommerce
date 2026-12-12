import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface OrderRecord {
  id: number;
  orderReference: string;
  orderDate: string;
  orderStatus: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCost: number;
  totalAmount: number;
  customerName: string;
  phone: string | null;
  city: string;
  paymentMethod: string | null;
  paymentStatus: string | null;
  itemCount: number;
}

@Component({
  selector: 'app-orders',
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class OrdersComponent {
  private readonly http = inject(HttpClient);

  protected readonly orders = signal<OrderRecord[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly searchTerm = signal('');
  protected readonly paymentFilter = signal('all');

  protected readonly pendingPayments = computed(() =>
    this.orders().filter((order) => order.paymentStatus === 'pending').length,
  );
  protected readonly paidTotal = computed(() =>
    this.orders()
      .filter((order) => order.paymentStatus === 'paid')
      .reduce((total, order) => total + Number(order.totalAmount), 0),
  );
  protected readonly filteredOrders = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const paymentStatus = this.paymentFilter();
    return this.orders().filter((order) => {
      const matchesSearch = !term ||
        `${order.orderReference} ${order.customerName} ${order.phone || ''} ${order.city}`
          .toLowerCase()
          .includes(term);
      return matchesSearch && (paymentStatus === 'all' || order.paymentStatus === paymentStatus);
    });
  });

  constructor() {
    this.loadOrders();
  }

  protected loadOrders() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<OrderRecord[]>('/api/orders').subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('مش قادرين نوصل لبيانات الطلبات. تأكد إن API وقاعدة البيانات شغالين.');
        this.loading.set(false);
      },
    });
  }

  protected updateSearch(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setPaymentFilter(event: Event) {
    this.paymentFilter.set((event.target as HTMLSelectElement).value);
  }

  protected paymentMethodLabel(method: string | null) {
    switch (method) {
      case 'credit_card': return 'Credit card';
      case 'debit_card': return 'Debit card';
      case 'cash_on_delivery': return 'Cash on delivery';
      case 'wallet': return 'Wallet';
      default: return 'Not recorded';
    }
  }

  protected statusLabel(status: string | null) {
    switch (status) {
      case 'paid': return 'Paid';
      case 'pending': return 'Pending';
      case 'failed': return 'Failed';
      case 'refunded': return 'Refunded';
      default: return 'Not recorded';
    }
  }
}
