import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-[#F8FAFC]" dir="rtl">
      <div class="bg-white border-b border-gray-200 px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          <div class="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
          <div class="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
      </div>

      <div class="p-6 max-w-7xl mx-auto space-y-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          @for (i of [1, 2, 3, 4]; track i) {
            <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div class="w-10 h-10 bg-gray-200 rounded-lg animate-pulse mb-3"></div>
              <div class="w-20 h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div class="w-16 h-6 bg-gray-200 rounded animate-pulse"></div>
            </div>
          }
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-100">
          <div class="p-4 border-b border-gray-100">
            <div class="w-32 h-5 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div class="divide-y divide-gray-100">
            @for (i of [1, 2, 3]; track i) {
              <div class="p-4 flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                  <div class="space-y-2">
                    <div class="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div class="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
                <div class="w-16 h-6 bg-gray-200 rounded-full animate-pulse"></div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardSkeletonComponent {}
