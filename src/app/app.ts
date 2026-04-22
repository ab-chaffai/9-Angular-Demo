import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  actions: Array<any> = [
    {id: 1, title: "Home", route: "/home", icon: "house-fill"},
    {id: 2, title: "Products", route: "/products", icon: "list-ul"},
    {id: 3, title: "New Product", route: "/newProduct", icon: "bag-plus-fill"},
  ];

  currentAction:any;

  setCurrentAction(action:any){
    this.currentAction = action;
  }
}
