import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';

interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  orderCount: number;
}

@Component({
  selector: 'app-customers',
  imports: [CommonModule],
  templateUrl: './customers.html',
  styleUrl: './customers.css',
})
export class CustomersComponent {
  private readonly http = inject(HttpClient);

  protected readonly customers = signal<Customer[]>([]);
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | Customer['status']>('all');
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  protected readonly activeCount = computed(
    () => this.customers().filter((customer) => customer.status === 'active').length,
  );
  protected readonly orderCount = computed(
    () => this.customers().reduce((total, customer) => total + customer.orderCount, 0),
  );
  protected readonly filteredCustomers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return this.customers().filter((customer) => {
      const matchesSearch = !term ||
        `${customer.firstName} ${customer.lastName} ${customer.email} ${customer.phone || ''}`
          .toLowerCase()
          .includes(term);
      return matchesSearch && (status === 'all' || customer.status === status);
    });
  });

  constructor() {
    this.loadCustomers();
  }

  protected loadCustomers() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<Customer[]>('/api/customers').subscribe({
      next: (customers) => {
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('مش قادرين نوصل لبيانات العملاء. تأكد إن API شغالة على المنفذ 3000.');
        this.loading.set(false);
      },
    });
  }

  protected updateSearch(event: Event) {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected setStatusFilter(event: Event) {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | Customer['status']);
  }

  protected fullName(customer: Customer) {
    return `${customer.firstName} ${customer.lastName}`;
  }
}
