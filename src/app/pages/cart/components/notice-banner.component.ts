import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notice-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mx-5 mt-4 bg-[#DBEAFE] border border-[#93C5FD] rounded-xl p-3.5 flex gap-3">
      <span class="text-[#3B82F6] shrink-0 mt-0.5">ℹ️</span>
      <div>
        <div class="text-[14px] font-semibold text-[#1E40AF] mb-1">ملاحظة هامة</div>
        <div class="text-[13px] text-[#3B82F6] leading-relaxed">
          سلتك تحتوي على أصناف من مطاعم مختلفة. سيتم إنشاء طلب منفصل لكل مطعم برسوم توصيل مستقلة.
        </div>
      </div>
    </div>
  `,
})
export class NoticeBannerComponent {}
