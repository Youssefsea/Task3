import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface DishRef {
  id: number|string;
  name: string;
}

@Component({
  selector: 'app-delete-confirmation-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen && dish) {
      <div class="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" (click)="close.emit()"></div>

      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl w-full max-w-[400px] p-8 text-center" (click)="$event.stopPropagation()">
          <div class="w-16 h-16 bg-[#FEE2E2] rounded-full flex items-center justify-center mx-auto mb-4 animate-shake">
            <span class="text-3xl text-[#EF4444]">🗑️</span>
          </div>

          <h3 class="text-xl font-bold text-[#1A1A1A] mb-2">حذف الطبق؟</h3>

          <p class="text-sm text-[#6B7280] mb-1">
            هل أنت متأكد من حذف
            <span class="font-bold text-[#1A1A1A]"> «{{ dish.name }}» </span>
            ؟
          </p>

          <p class="text-xs text-[#EF4444] mb-6">هذا الإجراء لا يمكن التراجع عنه</p>

          <div class="flex gap-3 justify-center">
            <button
              (click)="close.emit()"
              [disabled]="loading()"
              class="px-6 py-3 bg-[#F3F4F6] text-[#6B7280] rounded-xl hover:bg-[#E5E7EB] transition-colors disabled:opacity-50 min-w-[120px]"
            >
              إلغاء
            </button>
            <button
              (click)="handleConfirm()"
              [disabled]="loading()"
              class="px-6 py-3 bg-[#EF4444] text-white rounded-xl hover:bg-[#DC2626] transition-colors disabled:opacity-50 min-w-[120px] flex items-center justify-center gap-2"
            >
              @if (loading()) {
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>جاري الحذف...</span>
              } @else {
                <span>نعم، احذف</span>
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    @keyframes shake {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-5deg); }
      75% { transform: rotate(5deg); }
    }
    .animate-shake { animation: shake 0.5s ease-in-out infinite; }
  `],
})
export class DeleteConfirmationModalComponent {
  @Input() isOpen = false;
  @Input() dish: DishRef | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<number|string>();

  loading = signal(false);

  async handleConfirm(): Promise<void> {
    if (!this.dish) return;
    this.loading.set(true);
    try {
      this.confirm.emit(this.dish.id);
      this.close.emit();
    } finally {
      this.loading.set(false);
    }
  }
}
