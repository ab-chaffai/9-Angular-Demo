import { Component, signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService } from '../services/product-service';
import { Product } from '../model/product.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { FormsModule } from '@angular/forms';
import { Paginator, PaginatorState } from 'primeng/paginator';

@Component({
  selector: 'app-products',
  imports: [Toast, ConfirmDialog, FormsModule, Paginator],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {

  private productsService = inject(ProductService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  products = signal<Array<Product>>([]);
  totalRecords = signal(0);
  rows = 3;
  first = 0;
  public keyword: string = "";

  private searchInput$ = new Subject<string>();

  constructor() {
    this.searchInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe(keyword => {
        this.first = 0;
        this.productsService.searchByKeyword(keyword);
      });

    this.productsService.products$
      .pipe(takeUntilDestroyed())
      .subscribe(result => {
        setTimeout(() => {
          this.products.set(result.data);
          this.totalRecords.set(result.total);
          if (this.productsService.getCurrentPage() === 1) {
            this.first = 0; // 👈 sync paginator sur page 1
          }
        });
      });
  }

  searchProducts() {
    this.searchInput$.next(this.keyword);
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 3;
    const page = Math.floor(this.first / this.rows) + 1;
    this.productsService.changePage(page, this.rows);
  }

  handleCheckedProduct(product: Product) {
    this.productsService.checkProduct(product)
      .subscribe({
        next: () => this.productsService.triggerRefresh(),
        error: (err) => console.log(err)
      });
  }

  handleDeleteProduct(product: Product) {
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer <strong>${product.name}</strong> ? Cette action est irréversible.`,
      header: '🗑️ Supprimer le produit',
      icon: 'pi pi-exclamation-circle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonProps: { severity: 'danger', outlined: false },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.productsService.deleteProduct(product.id)
          .subscribe({
            next: () => {
              this.productsService.triggerRefresh();
              this.messageService.add({
                severity: 'success',
                summary: 'Supprimé !',
                detail: `${product.name} a été supprimé avec succès`,
                life: 3000,
                icon: 'pi pi-check'
              });
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: `Impossible de supprimer ${product.name}`,
                life: 3000,
              });
            }
          });
      }
    });
  }
}
