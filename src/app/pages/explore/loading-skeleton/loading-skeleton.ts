// loading-skeleton.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  imports: [],
  templateUrl: './loading-skeleton.html',
})
export class LoadingSkeleton {
  readonly skeletons = [1, 2, 3, 4, 5, 6];
  readonly dishPlaceholders = [1, 2, 3];
}
