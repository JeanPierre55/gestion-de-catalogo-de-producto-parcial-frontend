import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { map, Observable } from 'rxjs';

export interface Product {
  id?: string;
  _id?: string;
  name?: string;
  price?: number;
  description?: string;
  category?: string;
  nombre?: string;
  precio?: number;
  precioxcantidad?: number;
  descripcion?: string;
  subcategoria?: string;
  estado?: string;
}

interface ApiListResponse<T> {
  data: T[];
}

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl + '/productos';

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[] | ApiListResponse<Product>>(this.baseUrl).pipe(
      map((res) => (Array.isArray(res) ? res : res.data ?? []))
    );
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, product);
  }

  createProductFormData(formData: FormData): Observable<unknown> {
    return this.http.post(this.baseUrl, formData);
  }

  updateProduct(id: string, product: Product): Observable<Product> {
    return this.http.put<Product>(this.baseUrl + '/' + id, product);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(this.baseUrl + '/' + id);
  }
}
