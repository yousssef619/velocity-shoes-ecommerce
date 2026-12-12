import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class CheckoutComponent {
  protected readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  // Checkout Stepper State
  protected readonly activeStep = signal<'shipping' | 'payment' | 'review'>('shipping');

  // Shipping Address Form State
  protected readonly firstName = signal<string>('');
  protected readonly lastName = signal<string>('');
  protected readonly street = signal<string>('');
  protected readonly city = signal<string>('');
  protected readonly state = signal<string>('');
  protected readonly zip = signal<string>('');
  protected readonly phone = signal<string>('');
  protected readonly shippingError = signal<string>('');

  // Payment State
  protected readonly selectedPayment = signal<'credit' | 'Cash'>('credit');
  protected readonly paymentError = signal<string>('');
  protected readonly orderError = signal('');
  protected readonly isSubmitting = signal(false);

  // Order Complete Modal
  protected readonly orderPlaced = signal<boolean>(false);
  protected readonly generatedOrderId = signal<string>('');

  // Computed Form Validations
  protected readonly isShippingValid = computed(() => {
    return (
      this.firstName().trim().length > 0 &&
      this.lastName().trim().length > 0 &&
      this.street().trim().length > 0 &&
      this.city().trim().length > 0 &&
      this.state().trim().length > 0 &&
      this.zip().trim().length > 0 &&
      this.phone().trim().length > 0
    );
  });

  protected readonly isPaymentValid = computed(() => true);

  // Form input setters
  updateShippingField(field: string, event: Event) {
    const val = (event.target as HTMLInputElement).value;
    switch (field) {
      case 'firstName':
        this.firstName.set(val);
        break;
      case 'lastName':
        this.lastName.set(val);
        break;
      case 'street':
        this.street.set(val);
        break;
      case 'city':
        this.city.set(val);
        break;
      case 'state':
        this.state.set(val);
        break;
      case 'zip':
        this.zip.set(val);
        break;
      case 'phone':
        this.phone.set(val);
        break;
    }
    this.shippingError.set('');
  }

  selectPayment(method: 'credit' | 'Cash') {
    this.selectedPayment.set(method);
    this.paymentError.set('');
  }

  goToStep(step: 'shipping' | 'payment' | 'review') {
    if (step === 'payment' && !this.isShippingValid()) {
      this.shippingError.set('Please fill out all shipping fields correctly before proceeding.');
      return;
    }
    if (step === 'review') {
      if (!this.isShippingValid()) {
        this.shippingError.set('Please complete the shipping information first.');
        this.activeStep.set('shipping');
        return;
      }
      if (!this.isPaymentValid()) {
        this.paymentError.set('Please complete your credit card payment details first.');
        this.activeStep.set('payment');
        return;
      }
    }
    this.activeStep.set(step);
  }

  submitShipping() {
    if (this.isShippingValid()) {
      this.goToStep('payment');
    } else {
      this.shippingError.set('Please fill in all shipping fields.');
    }
  }

  submitPayment() {
    if (this.isPaymentValid()) {
      this.goToStep('review');
    } else {
      this.paymentError.set('Please enter valid payment details.');
    }
  }

  async placeOrder() {
    if (!this.isShippingValid() || !this.isPaymentValid()) {
      this.showToast('Please correct errors before placing your order.');
      return;
    }
    if (!this.cartService.items().length) {
      this.orderError.set('السلة فاضية؛ أضف منتجًا قبل تأكيد الطلب.');
      return;
    }

    this.orderError.set('');
    this.isSubmitting.set(true);
    try {
      const result = await firstValueFrom(this.http.post<{ orderReference: string }>('/api/orders', {
        shipping: {
          firstName: this.firstName(),
          lastName: this.lastName(),
          street: this.street(),
          city: this.city(),
          state: this.state(),
          zip: this.zip(),
          phone: this.phone(),
        },
        paymentMethod: this.selectedPayment() === 'credit' ? 'credit_card' : 'cash_on_delivery',
        couponCode: this.cartService.appliedCoupon()?.code || null,
        items: this.cartService.items().map((item) => ({
          productId: item.product.id,
          size: item.selectedSize,
          color: item.selectedColor,
          quantity: item.quantity,
        })),
      }));
      this.generatedOrderId.set(result.orderReference);
      this.orderPlaced.set(true);
    } catch (error: any) {
      this.orderError.set(error?.error?.message || 'حصلت مشكلة أثناء حفظ الطلب. تأكد من تشغيل API وحاول مرة أخرى.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  completeCheckout() {
    this.cartService.clearCart();
    this.orderPlaced.set(false);
    this.router.navigate(['/orders']);
  }

  private showToast(message: string) {
    const toast = document.createElement('div');
    toast.className =
      'fixed bottom-4 right-4 z-[9999] bg-error text-white px-md py-sm rounded-xl shadow-xl flex items-center gap-sm transform translate-y-10 opacity-0 transition-all duration-300';
    toast.innerHTML = `<span class="material-symbols-outlined">error</span> <span>${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-10', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('translate-y-10', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}
