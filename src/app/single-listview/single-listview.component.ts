import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Spiro } from '../spiro.service';

@Component({
  selector: 'app-single-listview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './single-listview.component.html',
  styleUrls: ['./single-listview.component.css']
})
export class SingleListviewComponent implements OnInit {
  singleProduct: any = null;
  loading = false;
  error: string | null = null;
  private readonly MAX_RETRIES = 2; // total attempts (initial + retries)
  private readonly RETRY_DELAY_MS = 1000; // ms

  constructor(private route: ActivatedRoute, private spiro: Spiro) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    // Prefer navigation state (product object passed from the list) for reliability
    const navState = window.history?.state || null;
    if (navState && navState.product) {
      this.singleProduct = navState.product;
      this.loading = false;
      return;
    }

    if (id) {
      this.loadProduct(id);
    } else {
      this.error = 'Invalid product id.';
    }
  }

  loadProduct(id: string, attempt = 1) {
    this.singleProduct = null;
    this.error = null;
    this.loading = true;
    const url = `https://dummyjson.com/products/${id}`;
    console.log(`Fetching product URL: ${url} (attempt ${attempt}/${this.MAX_RETRIES})`);

    this.spiro.getSingleProduct(id).subscribe({
      next: (data: any) => {
        // Normalize response that might be { id:..., title:... } or { product: { ... } }
        const product = data && (data.id ? data : (data.product ? data.product : null));
        if (product) {
          this.singleProduct = product;
          this.loading = false;
          console.log('single product:', product);
        } else {
          console.warn('Unexpected single product response:', data);
          this.error = 'Product data invalid or not found.';
          this.loading = false;
        }
      },
      error: err => {
        console.error('Failed to load product via HttpClient', err);
        if (attempt < this.MAX_RETRIES) {
          console.warn(`HttpClient failed, retrying in ${this.RETRY_DELAY_MS}ms... (attempt ${attempt + 1}/${this.MAX_RETRIES})`);
          setTimeout(() => this.loadProduct(id, attempt + 1), this.RETRY_DELAY_MS);
          return;
        }

        // Fallback using window.fetch to handle intermittent proxy/CORS issues or to gather extra diagnostics
        fetch(url)
          .then(async resp => {
            if (!resp.ok) throw new Error(`Fallback fetch failed: ${resp.status} ${resp.statusText}`);
            const json = await resp.json();
            const product = json && (json.id ? json : (json.product ? json.product : null));
            if (product) {
              console.warn('Fallback fetch succeeded', product);
              this.singleProduct = product;
            } else {
              console.warn('Fallback fetch returned unexpected shape', json);
              throw new Error('Invalid fallback response');
            }
            this.loading = false;
          })
          .catch(e => {
            console.error('Fallback fetch also failed', e);
            if (attempt < this.MAX_RETRIES) {
              console.warn(`Fallback failed, retrying in ${this.RETRY_DELAY_MS}ms... (attempt ${attempt + 1}/${this.MAX_RETRIES})`);
              setTimeout(() => this.loadProduct(id, attempt + 1), this.RETRY_DELAY_MS);
              return;
            }
            this.error = `Could not load product (${e?.message || e}). Please try again.`;
            this.loading = false;
          });
      }
    });
  }

  retry() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadProduct(id);
  }
}
