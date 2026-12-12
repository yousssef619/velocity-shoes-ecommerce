import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-products',
  imports: [CommonModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class ProductsComponent {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly route = inject(ActivatedRoute);

  // States
  protected readonly allProducts = this.productService.getProducts();

  protected readonly selectedCategory = signal<string | null>(null);
  protected readonly selectedBrands = signal<string[]>([]);
  protected readonly selectedSize = signal<number | null>(null);
  protected readonly selectedColor = signal<string | null>(null);
  protected readonly maxPrice = signal<number>(10000);
  protected readonly sortBy = signal<string>('Newest Arrivals');

  protected mobileFiltersOpen = false;

  // Available Sizes in mock
  protected readonly sizes = [40, 41, 42, 43, 44, 45, 46, 47];
  protected readonly brands = computed(() => {
    const databaseBrands = [...new Set(this.allProducts().map((product) => product.brand).filter((brand): brand is string => !!brand))];
    return databaseBrands.length ? databaseBrands : ['Velocity Core', 'AeroStride', 'Peak Form'];
  });

  // Available Colors
  protected readonly colors = [
    { name: 'Black', hex: '#000000' },
    { name: 'White', hex: '#ffffff' },
    { name: 'Blue', hex: '#0038dd' },
    { name: 'Grey', hex: '#7e7576' },
  ];

  // Computed filtered list
  protected readonly filteredProducts = computed(() => {
    let result = [...this.allProducts()];

    // 1. Category Filter
    const cat = this.selectedCategory();
    if (cat) {
      result = result.filter((p) => p.category.toLowerCase() === cat.toLowerCase());
    }

    // 2. Brand Filter (mock brand names based on tags / keywords in desc)
    const brands = this.selectedBrands();
    if (brands.length > 0) {
      result = result.filter((p) => {
        if (p.brand) return brands.includes(p.brand);
        const text = (p.name + ' ' + p.description).toLowerCase();
        return brands.some((brand) => brand === 'Velocity Core'
          ? text.includes('velocity') || text.includes('kinetic')
          : brand === 'AeroStride'
            ? text.includes('aero') || text.includes('stealth')
            : text.includes('pure') || text.includes('trail') || text.includes('heritage'));
      });
    }

    // 3. Size Filter
    const size = this.selectedSize();
    if (size) {
      result = result.filter((p) => p.sizes.includes(size));
    }

    // 4. Color Filter
    const col = this.selectedColor();
    if (col) {
      result = result.filter((p) =>
        p.colors.some((c) => c.name.toLowerCase().includes(col.toLowerCase())),
      );
    }

    // 5. Price Filter
    const priceLimit = this.maxPrice();
    result = result.filter((p) => p.price <= priceLimit);

    // 6. Sort
    const sort = this.sortBy();
    if (sort === 'Price: Low to High') {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === 'Price: High to Low') {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === 'Top Rated') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      // Newest (Default) - mock new arrivals first
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    }

    return result;
  });

  constructor() {
    // React to route query params change
    this.route.queryParams.subscribe((params) => {
      const cat = params['category'];
      this.selectedCategory.set(cat || null);
    });
  }

  // Toggles
  toggleBrand(brand: string) {
    const current = this.selectedBrands();
    if (current.includes(brand)) {
      this.selectedBrands.set(current.filter((b) => b !== brand));
    } else {
      this.selectedBrands.set([...current, brand]);
    }
  }

  selectSize(size: number) {
    if (this.selectedSize() === size) {
      this.selectedSize.set(null); // toggle off
    } else {
      this.selectedSize.set(size);
    }
  }

  selectColor(colorName: string) {
    if (this.selectedColor() === colorName) {
      this.selectedColor.set(null); // toggle off
    } else {
      this.selectedColor.set(colorName);
    }
  }

  updateMaxPrice(event: Event) {
    const input = event.target as HTMLInputElement;
    this.maxPrice.set(Number(input.value));
  }

  changeSort(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.sortBy.set(select.value);
  }

  toggleMobileFilters() {
    this.mobileFiltersOpen = !this.mobileFiltersOpen;
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();
    const defaultColor = product.colors[0]?.name || 'Default';
    const defaultSize = product.sizes[0] || 42;
    this.cartService.addToCart(product, 1, defaultColor, defaultSize);

    // Dynamic toast notification
    const toast = document.createElement('div');
    toast.className =
      'fixed bottom-4 right-4 z-[9999] bg-secondary text-white px-md py-sm rounded-xl shadow-xl flex items-center gap-sm transform translate-y-10 opacity-0 transition-all duration-300';
    toast.innerHTML = `<span class="material-symbols-outlined">check_circle</span> <span>Added ${product.name} to Cart</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-10', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('translate-y-10', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  clearAllFilters() {
    this.selectedBrands.set([]);
    this.selectedSize.set(null);
    this.selectedColor.set(null);
    this.maxPrice.set(10000);
    this.sortBy.set('Newest Arrivals');
  }
}
