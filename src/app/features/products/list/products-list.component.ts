import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductsService, Product } from '../../../core/services/products.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.css'
})
export class ProductsListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productsService = inject(ProductsService);
  private auth = inject(AuthService);
  private router = inject(Router);

  products: Product[] = [];
  error = '';
  success = '';
  currentView: 'create' | 'saved' = 'create';
  editingProductId: string | null = null;
  savingEdit = false;

  form = this.fb.group({
    nombre: ['', [Validators.required]],
    descripcion: [''],
    subcategoria: [''],
    precio: [0, [Validators.required]],
    precioxcantidad: [0, [Validators.required]],
    estado: ['activo', [Validators.required]]
  });

  editForm = this.fb.group({
    nombre: ['', [Validators.required]],
    descripcion: [''],
    subcategoria: [''],
    precio: [0, [Validators.required]],
    precioxcantidad: [0, [Validators.required]],
    estado: ['activo', [Validators.required]]
  });

  ngOnInit(): void {
    this.refreshProducts();
  }

  refreshProducts(): void {
    this.loadProducts();
  }

  private loadProducts(): void {
    this.productsService.getProducts().subscribe({
      next: (data) => (this.products = data),
      error: () => (this.error = 'No se pudieron cargar los productos')
    });
  }

  setView(view: 'create' | 'saved'): void {
    this.currentView = view;
    this.error = '';
    this.success = '';
    if (view !== 'saved') {
      this.cancelEdit();
    }
  }

  createProduct(): void {
    if (this.form.invalid) {
      this.error = 'Completa el formulario';
      this.success = '';
      return;
    }

    const raw = this.form.getRawValue();
    const formData = new FormData();
    formData.append('nombre', raw.nombre ?? '');
    formData.append('descripcion', raw.descripcion ?? '');
    formData.append('subcategoria', raw.subcategoria ?? '');
    formData.append('precio', String(raw.precio ?? 0));
    formData.append('precioxcantidad', String(raw.precioxcantidad ?? 0));
    formData.append('estado', raw.estado ?? 'activo');

    this.productsService.createProductFormData(formData).subscribe({
      next: () => {
        this.error = '';
        this.success = 'Producto creado correctamente';
        this.form.reset({
          nombre: '',
          descripcion: '',
          subcategoria: '',
          precio: 0,
          precioxcantidad: 0,
          estado: 'activo'
        });
        this.setView('saved');
        this.loadProducts();
      },
      error: () => {
        this.success = '';
        this.error = 'No se pudo crear el producto';
      }
    });
  }

  getProductName(product: Product): string {
    return product.name ?? product.nombre ?? 'Sin nombre';
  }

  getProductDescription(product: Product): string {
    return product.description ?? product.descripcion ?? '-';
  }

  getProductCategory(product: Product): string {
    return product.category ?? product.subcategoria ?? '-';
  }

  getProductPrice(product: Product): number {
    return Number(product.price ?? product.precio ?? 0);
  }

  getProductState(product: Product): string {
    return product.estado ?? '-';
  }

  getProductId(product: Product): string | null {
    return product.id ?? product._id ?? null;
  }

  startEdit(product: Product): void {
    const productId = this.getProductId(product);
    if (!productId) {
      this.error = 'No se puede editar: el producto no tiene id';
      this.success = '';
      return;
    }

    this.editingProductId = productId;
    this.error = '';
    this.success = '';
    this.editForm.reset({
      nombre: this.getProductName(product),
      descripcion: this.getProductDescription(product) === '-' ? '' : this.getProductDescription(product),
      subcategoria: this.getProductCategory(product) === '-' ? '' : this.getProductCategory(product),
      precio: this.getProductPrice(product),
      precioxcantidad: Number(product.precioxcantidad ?? 0),
      estado: product.estado ?? 'activo'
    });
  }

  cancelEdit(): void {
    this.editingProductId = null;
    this.savingEdit = false;
    this.editForm.reset({
      nombre: '',
      descripcion: '',
      subcategoria: '',
      precio: 0,
      precioxcantidad: 0,
      estado: 'activo'
    });
  }

  saveEdit(): void {
    if (!this.editingProductId) {
      return;
    }

    if (this.editForm.invalid) {
      this.error = 'Completa los datos obligatorios para editar';
      this.success = '';
      return;
    }

    const raw = this.editForm.getRawValue();
    const payload: Product = {
      nombre: raw.nombre ?? '',
      descripcion: raw.descripcion ?? '',
      subcategoria: raw.subcategoria ?? '',
      precio: Number(raw.precio ?? 0),
      precioxcantidad: Number(raw.precioxcantidad ?? 0),
      estado: raw.estado ?? 'activo'
    };

    this.savingEdit = true;
    this.productsService.updateProduct(this.editingProductId, payload).subscribe({
      next: () => {
        this.savingEdit = false;
        this.error = '';
        this.success = 'Producto actualizado correctamente';
        this.cancelEdit();
        this.refreshProducts();
      },
      error: () => {
        this.savingEdit = false;
        this.success = '';
        this.error = 'No se pudo actualizar el producto';
      }
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
