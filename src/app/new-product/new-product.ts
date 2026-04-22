import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../services/product-service';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-new-product',
  imports: [ReactiveFormsModule, Toast, InputTextModule, InputNumberModule, CheckboxModule, ButtonModule],
  templateUrl: './new-product.html',
  styleUrl: './new-product.css',
})
export class NewProduct implements OnInit {
  public productForm!: FormGroup;

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private productsService = inject(ProductService);
  private messageService = inject(MessageService);

  ngOnInit(): void {
    this.productForm = this.fb.group({
      name: this.fb.control('', [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern('^[a-zA-ZÀ-ÿ ]*$')
      ]),
      price: this.fb.control(0, [Validators.required, Validators.min(1)]),
      checked: this.fb.control(false)
    });
  }

  handleSave() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.productsService.saveProduct(this.productForm.value)
      .subscribe({
        next: () => {
          this.productsService.triggerRefresh(); // 👈 reset page 1 + reload
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Produit ajouté avec succès',
            life: 3000
          });
          setTimeout(() => this.router.navigate(['/products']), 500);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Impossible d\'ajouter le produit',
            life: 3000
          });
        }
      });
  }

  handleReset() {
    this.productForm.reset({ price: 0, checked: false });
  }
}
