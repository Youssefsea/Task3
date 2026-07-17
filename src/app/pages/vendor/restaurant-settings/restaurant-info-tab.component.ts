import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RestaurantData } from './restaurant-data.model';

@Component({
  selector: 'app-restaurant-info-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white rounded-2xl shadow-sm">
      <div class="p-7 border-b border-[#E5E7EB]">
        <div class="mb-6">
          <div class="h-4"></div>

          <h3 class="text-xl font-semibold text-[#1A1A1A] mb-1">المعلومات الأساسية</h3>
          <div class="h-2"></div>

          <p class="text-sm text-[#6B7280]">المعلومات التي تظهر للعملاء في التطبيق</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-4">اسم المطعم</label>
            <div class="h-2"></div>

            <input
              type="text"
              [ngModel]="data.name || ''"
              (ngModelChange)="onNameChange($event)"
              class="w-full h-12 px-4 bg-[#F3F4F6] border border-[#E5E7EB] rounded-[10px] text-sm text-[#6B7280]"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">رقم الهاتف</label>
            <div class="h-2"></div>

            <div class="flex">
              <div class="flex items-center px-3 bg-[#F3F4F6] border border-[#E5E7EB] rounded-r-[10px] border-l-0">
                <span class="text-sm text-[#6B7280]">+20</span>
              </div>
              <input
                type="tel"
                [ngModel]="data.phone || ''"
                (ngModelChange)="onPhoneChange($event)"
                class="flex-1 h-12 px-4 bg-[#F3F4F6] border border-[#E5E7EB] rounded-l-[10px] text-sm text-[#6B7280]"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">البريد الإلكتروني ✉️</label>

            <div class="h-2"></div>

            <div class="relative">
              <input
                type="email"
                [ngModel]="data.email || ''"
                (ngModelChange)="onEmailChange($event)"
                class="w-full h-12 px-4 pr-10 bg-[#F3F4F6] border border-[#E5E7EB] rounded-[10px] text-sm text-[#6B7280]"
              />
            </div>
            <div class="flex items-center gap-1 mt-2">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-[#D1FAE5] text-[#10B981] rounded-xl text-xs font-medium">
                ✓ موثق
              </span>
            </div>
          </div>

          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
              وصف المطعم <span class="text-[#10B981] text-xs">(قابل للتعديل)</span>
            </label>
            <div class="h-2"></div>

            <textarea
              [ngModel]="data.description || ''"
              (ngModelChange)="onDescriptionChange($event)"
              placeholder="اكتب وصفاً جذاباً لمطعمك يجذب العملاء..."
              rows="4"
              class="w-full px-4 py-3 border border-[#E5E7EB] rounded-[10px] text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] resize-y transition-all"
            ></textarea>
            <div class="flex justify-between items-center mt-1">
              <p class="text-xs text-[#9CA3AF]">وصف جيد يساعد العملاء على اختيار مطعمك</p>
              <p class="text-xs text-[#9CA3AF]">{{ (data.description || '').length }}/500</p>
            </div>
          </div>
        </div>
      </div>

      <div class="h-4"></div>

      <div class="p-7">
        <div class="mb-6">
          <h3 class="text-xl font-semibold text-[#1A1A1A] mb-1">أوقات العمل</h3>
          <div class="h-2"></div>

          <p class="text-sm text-[#6B7280]">حدد أوقات الفتح والإغلاق</p>
          <div class="h-2"></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
              وقت الفتح <span class="text-[#10B981] text-xs">(قابل للتعديل)</span>
            </label>
            <div class="h-2"></div>

            <input
              type="time"
              [ngModel]="data.open_time || ''"
              (ngModelChange)="onOpenTimeChange($event)"
              class="w-full h-12 px-4 border border-[#E5E7EB] rounded-[10px] text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] transition-all"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-[#1A1A1A] mb-2">
              وقت الإغلاق <span class="text-[#10B981] text-xs">(قابل للتعديل)</span>
            </label>
            <div class="h-2"></div>

            <input
              type="time"
              [ngModel]="data.close_time || ''"
              (ngModelChange)="onCloseTimeChange($event)"
              class="w-full h-12 px-4 border border-[#E5E7EB] rounded-[10px] text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RestaurantInfoTabComponent {
  @Input() data: Partial<RestaurantData> = {};
  @Output() dataChange = new EventEmitter<Partial<RestaurantData>>();

  private emit(partial: Partial<RestaurantData>): void {
    this.dataChange.emit({ ...this.data, ...partial });
  }

  onNameChange(value: string): void {
    if (value.length <= 500) this.emit({ name: value });
  }

  onPhoneChange(value: string): void {
    if (value.length <= 500) this.emit({ phone: value });
  }

  onEmailChange(value: string): void {
    if (value.length <= 500) this.emit({ email: value });
  }

  onDescriptionChange(value: string): void {
    if (value.length <= 500) this.emit({ description: value });
  }

  onOpenTimeChange(value: string): void {
    this.emit({ open_time: value });
  }

  onCloseTimeChange(value: string): void {
    this.emit({ close_time: value });
  }
}
