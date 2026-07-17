import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, CheckCircle, XCircle, X } from 'lucide-angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="fixed top-20 left-1/2 -translate-x-1/2 z-[100] animate-slide-down">
      <div
        [class]="'flex items-center gap-3 px-5 py-4 rounded-xl shadow-xl border-r-4 ' +
          (type === 'success' ? 'bg-[#D1FAE5] border-[#10B981]' : 'bg-[#FEE2E2] border-[#EF4444]')"
        style="min-width: 320px; max-width: 400px;"
      >
        @if (type === 'success') {
          <lucide-icon [img]="CheckCircle" class="w-5 h-5 text-[#10B981] flex-shrink-0"></lucide-icon>
        } @else {
          <lucide-icon [img]="XCircle" class="w-5 h-5 text-[#EF4444] flex-shrink-0"></lucide-icon>
        }
        <span class="text-sm text-[#1A1A1A] flex-1">{{ message }}</span>
        <button (click)="onClose.emit()" class="p-1 hover:bg-white/50 rounded transition-colors flex-shrink-0">
          <lucide-icon [img]="X" class="w-4 h-4 text-[#6B7280]"></lucide-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slide-down {
      from { transform: translate(-50%, -100%); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }
    .animate-slide-down { animation: slide-down 0.3s ease-out; }
  `],
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input() type: 'success' | 'error' = 'success';
  @Input() message = '';
  @Output() onClose = new EventEmitter<void>();

  CheckCircle = CheckCircle;
  XCircle = XCircle;
  X = X;

  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.timer = setTimeout(() => this.onClose.emit(), 4000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }
}
