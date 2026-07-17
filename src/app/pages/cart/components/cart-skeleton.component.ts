import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cart-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-[#F5F5F5] pb-32" dir="rtl">
      <div class="px-5 py-4">
        <div class="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
      </div>

      <div class="px-5 space-y-4">
        @for (i of [1, 2]; track i) {
          <div class="bg-white rounded-2xl p-4 shadow-sm">
            <div class="flex gap-4">
              <div class="w-24 h-24 bg-gray-200 rounded-xl animate-pulse shrink-0"></div>
              <div class="flex-1 space-y-2">
                <div class="w-3/4 h-5 bg-gray-200 rounded animate-pulse"></div>
                <div class="w-1/2 h-4 bg-gray-200 rounded animate-pulse"></div>
                <div class="flex items-center justify-between mt-4">
                  <div class="w-16 h-6 bg-gray-200 rounded animate-pulse"></div>
                  <div class="w-24 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>

      <div class="mx-5 mt-6 bg-white rounded-2xl p-4 shadow-sm">
        <div class="space-y-3">
          <div class="flex justify-between">
            <div class="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div class="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div class="flex justify-between">
            <div class="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div class="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div class="border-t pt-3 flex justify-between">
            <div class="w-20 h-5 bg-gray-200 rounded animate-pulse"></div>
            <div class="w-20 h-5 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </div>

      <div class="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <div class="w-full h-12 bg-gray-200 rounded-xl animate-pulse"></div>
      </div>
    </div>
  `,
})
export class CartSkeletonComponent {}
