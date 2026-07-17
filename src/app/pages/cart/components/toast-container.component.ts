import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 items-center" dir="rtl">
      @for (m of toast.messages(); track m.id) {
        <div
          class="px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 min-w-[220px] justify-center"
          [ngClass]="{
            'bg-[#10B981] text-white': m.type === 'success',
            'bg-[#EF4444] text-white': m.type === 'error',
            'bg-[#3B82F6] text-white': m.type === 'info'
          }"
        >
          {{ m.text }}
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  toast = inject(ToastService);
}
