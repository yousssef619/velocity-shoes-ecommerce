import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppliedCoupon, CartService } from '../../services/cart.service';
import { Product, ProductService } from '../../services/product.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class CartComponent {
  protected readonly cartService = inject(CartService);
  private readonly http = inject(HttpClient);
  private readonly productService = inject(ProductService);

  protected readonly promoCode = signal('');
  protected readonly promoApplied = signal(false);
  protected readonly promoError = signal('');
  protected readonly discountAmount = computed(() => this.cartService.couponDiscount());
  protected readonly currentSubtotal = computed(() =>
    Math.max(0, this.cartService.subtotal() - this.discountAmount()),
  );
  protected readonly currentTotal = computed(() => this.cartService.total());
  protected readonly freeShippingProgress = computed(() =>
    Math.min(100, (this.cartService.subtotal() / 5000) * 100),
  );
  protected readonly amountUntilFreeShipping = computed(() =>
    Math.max(0, 5000 - this.cartService.subtotal()),
  );
  protected readonly accessories = computed(() =>
    this.productService.getProducts()().filter((product) => product.category === 'Accessories').slice(0, 4),
  );

  updateQuantity(id: string, delta: number, currentQty: number) {
    this.cartService.updateQuantity(id, currentQty + delta);
  }

  removeItem(id: string) {
    this.cartService.removeFromCart(id);
    this.showToast('Item removed from cart');
  }

  quickAddAccessory(accessory: Product) {
    const defaultColor = accessory.colors[0]?.name || 'Default';
    const defaultSize = accessory.sizes[0] || 1;
    this.cartService.addToCart(accessory, 1, defaultColor, defaultSize);
    this.showToast(`Added ${accessory.name} to Cart`);
  }

  onPromoInput(event: Event) {
    this.promoCode.set((event.target as HTMLInputElement).value.trim());
    this.promoError.set('');
    this.promoApplied.set(false);
    this.cartService.setCoupon(null);
  }

  applyPromo() {
    const code = this.promoCode().trim().toUpperCase();
    if (!code) return;
    const subtotal = this.cartService.subtotal();
    this.http
      .get<AppliedCoupon>(`/api/coupons/validate?code=${encodeURIComponent(code)}&subtotal=${subtotal}`)
      .subscribe({
        next: (coupon) => {
          this.cartService.setCoupon(coupon);
          this.promoApplied.set(true);
          this.promoError.set('');
          this.showToast(`Promo code ${coupon.code} applied`);
        },
        error: (error) => {
          this.cartService.setCoupon(null);
          this.promoApplied.set(false);
          this.promoError.set(error.error?.message || 'Could not validate this promo code.');
        },
      });
  }

  private showToast(message: string) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 z-[9999] bg-secondary text-white px-md py-sm rounded-xl shadow-xl flex items-center gap-sm transform translate-y-10 opacity-0 transition-all duration-300';
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.textContent = 'check_circle';
    const label = document.createElement('span');
    label.textContent = message;
    toast.append(icon, label);
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.remove('translate-y-10', 'opacity-0'), 10);
    setTimeout(() => {
      toast.classList.add('translate-y-10', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}
