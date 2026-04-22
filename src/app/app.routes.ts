import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Products } from './products/products';
import { NewProduct } from './new-product/new-product';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'products', component: Products },
  { path: 'newProduct', component: NewProduct },
];
