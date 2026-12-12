import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class DetailsComponent {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // States
  protected readonly product = signal<Product | null>(null);
  private readonly productId = signal<string | null>(null);

  protected readonly activeImage = signal<string>('');
  protected readonly selectedColorName = signal<string>('');
  protected readonly selectedSize = signal<number | null>(null);

  protected readonly relatedProducts = computed(() => {
    const current = this.product();
    if (!current) return [];

    // Find products in same category or standard apparel mocks
    const all = this.productService.getProducts()();
    return all.filter((p) => p.id !== current.id).slice(0, 4);
  });

  constructor() {
    // Read route param
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.productId.set(id);
      }
    });

    effect(() => {
      const id = this.productId();
      if (!id) return;
      const prod = this.productService.getProductById(id);
      if (!prod) {
        if (this.productService.isLoaded()) this.router.navigate(['/']);
        return;
      }
      this.product.set(prod);
      this.activeImage.set(prod.images[0] || prod.image);
      this.selectedColorName.set(prod.colors[0]?.name || '');
      this.selectedSize.set(prod.sizes[0] || null);
    });
  }

  selectImage(src: string) {
    this.activeImage.set(src);
  }

  selectColor(colorName: string) {
    this.selectedColorName.set(colorName);
  }

  selectSize(size: number) {
    this.selectedSize.set(size);
  }

  addToCart() {
    const prod = this.product();
    const size = this.selectedSize();
    const color = this.selectedColorName();

    if (!prod || !size || !color) return;

    this.cartService.addToCart(prod, 1, color, size);

    // Simple toast notification
    const toast = document.createElement('div');
    toast.className =
      'fixed bottom-4 right-4 z-[9999] bg-secondary text-white px-md py-sm rounded-xl shadow-xl flex items-center gap-sm transform translate-y-10 opacity-0 transition-all duration-300';
    toast.innerHTML = `<span class="material-symbols-outlined">check_circle</span> <span>Added ${prod.name} to Cart</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-10', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('translate-y-10', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  buyNow() {
    const prod = this.product();
    const size = this.selectedSize();
    const color = this.selectedColorName();

    if (!prod || !size || !color) return;

    this.cartService.addToCart(prod, 1, color, size);
    this.router.navigate(['/checkout']);
  }

  quickAddRelated(prod: Product, event: Event) {
    event.stopPropagation();
    const defaultColor = prod.colors[0]?.name || 'Default';
    const defaultSize = prod.sizes[0] || 42;
    this.cartService.addToCart(prod, 1, defaultColor, defaultSize);

    // Dynamic toast notification
    const toast = document.createElement('div');
    toast.className =
      'fixed bottom-4 right-4 z-[9999] bg-secondary text-white px-md py-sm rounded-xl shadow-xl flex items-center gap-sm transform translate-y-10 opacity-0 transition-all duration-300';
    toast.innerHTML = `<span class="material-symbols-outlined bg-blue">check_circle</span> <span>Added ${prod.name} to Cart</span>`;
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
