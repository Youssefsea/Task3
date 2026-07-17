import { Component, ElementRef, EventEmitter, input, Input, OnChanges, OnDestroy, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payment-proof-upload',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mt-4">
      <div class="flex items-center gap-2 mb-3">
        <span class="text-[14px] font-semibold text-[#1A1A1A]">📸 صورة إثبات الدفع</span>
        <span class="text-[#EF4444] text-[14px]">*</span>
      </div>

      <input
        #fileInput
        type="file"
        accept="image/*"
        class="sr-only"
        (change)="onFileChange($event)"
        [disabled]="isDisabled"
      />

      @if (!selectedImage) {
        <button
          type="button"
          (click)="!isDisabled && fileInput.click()"
          class="w-full h-12 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium mt-2"
        >
          اختيار صورة من الهاتف
        </button>

        <div
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave()"
          (drop)="onDrop($event)"
          (click)="!isDisabled && fileInput.click()"
          class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all mt-3"
          [ngClass]="{
            'border-[#E5A04D] bg-[#FEF3E2]': isDragging,
            'border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#E5A04D] hover:bg-[#FEF3E2]/50': !isDragging,
            'opacity-50 cursor-not-allowed': isDisabled
          }"
        >
          <div class="flex flex-col items-center gap-2">
            <div class="w-12 h-12 rounded-full bg-[#FEF3E2] flex items-center justify-center">
              <span class="text-[#E5A04D] text-xl">⬆️</span>
            </div>
            <div class="text-[14px] font-medium text-[#1A1A1A]">اضغط لرفع صورة الإيصال</div>
            <div class="text-[12px] text-[#6B7280]">أو اسحب الصورة وأفلتها هنا</div>
            <div class="text-[11px] text-[#9CA3AF] mt-1">PNG, JPG حتى 5 ميجابايت</div>
          </div>
        </div>
      } @else {
        <div class="relative rounded-xl overflow-hidden border-2 border-[#10B981] bg-[#D1FAE5]/20 mt-2">
          <div
            class="absolute top-3 right-3 bg-[#10B981] text-white px-3 py-1 rounded-full text-[12px] font-medium flex items-center gap-1 z-10"
          >
            <span>✓</span>
            <span>تم التحميل</span>
          </div>

          <button
            (click)="removeImage($event)"
            [disabled]="isDisabled"
            class="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors z-10 shadow-md"
          >
            <span class="text-[#EF4444]">✕</span>
          </button>

          <div class="p-3">
            <div class="relative w-full h-[180px] rounded-lg overflow-hidden bg-[#F3F4F6]">
              @if (previewUrl) {
                <img [src]="previewUrl" alt="Payment proof" class="w-full h-full object-contain" />
              }
            </div>

            <div class="mt-3 flex items-center gap-2 text-[13px] text-[#6B7280]">
              <span>🖼️</span>
              <span class="truncate">{{ selectedImage.name }}</span>
              <span class="text-[#9CA3AF]">({{ (selectedImage.size / 1024).toFixed(1) }} KB)</span>
            </div>
          </div>
        </div>
      }

      <div class="mt-2 text-[12px] text-[#9CA3AF] flex items-start gap-1.5">
        <span>💡</span>
        <span>ارفع صورة واضحة لإيصال الدفع (سكرين شوت) لتأكيد طلبك</span>
      </div>
    </div>
  `,
})
export class PaymentProofUploadComponent implements OnChanges, OnDestroy {
  @Input() selectedImage: File | null = null;
  @Input() isDisabled = false;
  @Output() imageSelect = new EventEmitter<File | null>();

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  previewUrl: string | null = null;
  isDragging = false;

  ngOnChanges(): void {
    // Keep the preview in sync when the parent clears/replaces selectedImage externally.
    if (!this.selectedImage && this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }

  ngOnDestroy(): void {
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
  }

  private handleFileSelect(file: File | null): void {
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('يرجى اختيار صورة فقط');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
        return;
      }

      if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = URL.createObjectURL(file);
      this.imageSelect.emit(file);
    } else {
      if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
      this.imageSelect.emit(null);
    }
  }

  onFileChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.handleFileSelect(input.files?.[0] || null);
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.isDragging = false;
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFileSelect(files[0]);
    }
  }

  removeImage(e: Event): void {
    e.stopPropagation();
    this.handleFileSelect(null);
    if (this.fileInputRef) this.fileInputRef.nativeElement.value = '';
  }
}
