import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Spiro } from '../spiro.service';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.css']
})
export class CardsComponent implements OnInit {
  products: any[] = [];

  constructor(private spiro: Spiro) {}

  ngOnInit() {
    this.spiro.getProducts().subscribe((data: any) => {
      this.products = data.products || [];
      console.log('products', this.products);
    });
  }

  trackById(index: number, item: any) {
    return item.id;
  }
}
