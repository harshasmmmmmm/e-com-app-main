import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ProductReviewResponse,
  ReviewApiService,
  ReviewItem
} from '../review-api.service';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review.component.html',
  styleUrls: ['./review.component.css']
})
export class ReviewComponent implements OnInit, OnChanges {
  @Input({ required: true }) productId!: number;
  @Input() allowAdd = true;

  reviews: ReviewItem[] = [];
  averageRating = 0;
  summaryGenerated = false;
  summaryGood: string[] = [];
  summaryBad: string[] = [];

  loading = false;
  submitting = false;
  deletingReviewId: number | null = null;
  errorMsg = '';
  successMsg = '';

  rating = 5;
  comment = '';

  constructor(private reviewApi: ReviewApiService) {}

  ngOnInit(): void {
    this.loadReviews();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productId'] && !changes['productId'].firstChange) {
      this.loadReviews();
    }
  }

  get canAdd(): boolean {
    return this.allowAdd && localStorage.getItem('role') === 'CUSTOMER';
  }

  get currentUsername(): string {
    return localStorage.getItem('username') || '';
  }

  loadReviews(): void {
    if (!this.productId) return;

    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.reviewApi.getProductReviews(this.productId).subscribe({
      next: (res: ProductReviewResponse) => {
        this.loading = false;
        this.averageRating = Number(res?.averageRating ?? 0);
        this.reviews = res?.reviews ?? [];
        this.generateAiSummary();
      },
      error: () => {
        this.loading = false;
        this.errorMsg = 'Failed to load reviews';
      }
    });
  }

  addReview(): void {
    if (!this.canAdd || !this.productId) return;

    this.submitting = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.reviewApi.createReview({
      productId: Number(this.productId),
      rating: Number(this.rating),
      comment: this.comment.trim()
    }).subscribe({
      next: () => {
        this.submitting = false;
        this.successMsg = 'Review added';
        this.comment = '';
        this.rating = 5;
        this.loadReviews();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err?.error?.message || err?.error || 'Failed to add review';
      }
    });
  }

  asStars(rating: number): string {
    const safe = Math.max(1, Math.min(5, Math.round(rating)));
    return '★'.repeat(safe) + '☆'.repeat(5 - safe);
  }

  canDelete(review: ReviewItem): boolean {
    return this.canAdd && review.username === this.currentUsername;
  }

  deleteReview(review: ReviewItem): void {
    if (!this.canDelete(review)) return;
    if (!confirm('Delete this review?')) return;

    this.deletingReviewId = review.reviewId;
    this.errorMsg = '';
    this.successMsg = '';

    this.reviewApi.deleteReview(review.reviewId).subscribe({
      next: () => {
        this.deletingReviewId = null;
        this.successMsg = 'Review deleted';
        this.loadReviews();
      },
      error: (err) => {
        this.deletingReviewId = null;
        this.errorMsg = err?.error?.message || err?.error || 'Failed to delete review';
      }
    });
  }

  private generateAiSummary(): void {
    const positives = new Map<string, number>();
    const negatives = new Map<string, number>();

    for (const review of this.reviews) {
      const text = (review.comment || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!text) continue;

      const clauses = this.splitClauses(text);

      for (const clause of clauses) {
        if (!clause) continue;
        const isNegative = this.isNegativeClause(clause);
        const phrase = this.extractThemePhrase(clause, isNegative);

        if (!phrase) continue;
        if (isNegative) {
          negatives.set(phrase, (negatives.get(phrase) || 0) + 1);
        } else {
          positives.set(phrase, (positives.get(phrase) || 0) + 1);
        }
      }
    }

    const top = (map: Map<string, number>) => Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([value]) => value);

    this.summaryGood = top(positives);
    this.summaryBad = top(negatives);
    this.summaryGenerated = true;
  }

  private splitClauses(text: string): string[] {
    return text
      .split(/\bbut\b|\bhowever\b|\bthough\b|[.!?]/g)
      .map(x => x.trim())
      .filter(Boolean);
  }

  private isNegativeClause(clause: string): boolean {
    const negativePatterns = [
      /\bnot\b/,
      /\bno\b/,
      /\bnever\b/,
      /\bbad\b/,
      /\bpoor\b/,
      /\bworst\b/,
      /\bissue\b/,
      /\bproblem\b/,
      /\bslow\b/,
      /\blate\b/,
      /\bdelay\b/,
      /\bbroken\b/,
      /\bdefect/
    ];
    return negativePatterns.some(p => p.test(clause));
  }

  private extractThemePhrase(clause: string, negative: boolean): string | null {
    const words = clause.split(' ').filter(Boolean);
    if (words.length === 0) return null;

    if (negative) {
      const negIdx = words.findIndex(w => w === 'not' || w === 'no' || w === 'never');
      if (negIdx !== -1) {
        const tail = words.slice(negIdx + 1, negIdx + 4).join(' ').trim();
        if (tail) return `not ${tail}`;
      }
    }

    const aspectWords = [
      'scent', 'smell', 'fragrance', 'quality', 'price', 'value', 'delivery',
      'shipping', 'packaging', 'battery', 'performance', 'fit', 'size', 'comfort',
      'material', 'design', 'color', 'service'
    ];

    const aspect = words.find(w => aspectWords.includes(w));
    if (aspect) return aspect;

    const sentimentWords = new Set([
      'good', 'great', 'excellent', 'amazing', 'nice', 'awesome', 'best',
      'bad', 'poor', 'worst', 'terrible', 'slow', 'late', 'broken'
    ]);
    const stopWords = new Set([
      'the', 'and', 'for', 'with', 'this', 'that', 'very', 'product', 'item',
      'was', 'are', 'have', 'has', 'but', 'too', 'from', 'about', 'just', 'really'
    ]);

    const specific = words.find(w => w.length > 2 && !stopWords.has(w) && !sentimentWords.has(w));
    return specific || null;
  }
}
