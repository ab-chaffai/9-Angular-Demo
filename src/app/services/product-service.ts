import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, switchMap, Observable, map } from 'rxjs';
import { Product } from '../model/product.model';

export interface PageRequest {
  page: number;
  limit: number;
  keyword: string;
}

export interface PageResult {
  data: Product[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8089/products';

  private pageSubject = new BehaviorSubject<PageRequest>({
    page: 1,
    limit: 3,
    keyword: ''
  });

  products$ = this.pageSubject.pipe(
    switchMap(req => {
      let url = `${this.apiUrl}?_page=${req.page}&_per_page=${req.limit}`;
      if (req.keyword) url += `&name_contains=${req.keyword}`;
      return this.http.get<any>(url).pipe(
        map(response => ({
          data: response.data ?? [],
          total: response.items ?? 0
        }))
      );
    })
  );

  getCurrentPage(): number {
    return this.pageSubject.value.page;
  }

  changePage(page: number, limit: number) {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current, page, limit });
  }

  searchByKeyword(keyword: string) {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current, keyword, page: 1 });
  }

  triggerRefresh() {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current, page: 1 }); // 👈 retour page 1
  }

  checkProduct(product: Product): Observable<Product> {
    return this.http.patch<Product>(`${this.apiUrl}/${product.id}`, { checked: !product.checked });
  }

  deleteProduct(idProduct: number) {
    return this.http.delete<any>(`${this.apiUrl}/${idProduct}`);
  }

  saveProduct(product: any) {
    return this.http.post<any>(this.apiUrl, product);
  }
}
