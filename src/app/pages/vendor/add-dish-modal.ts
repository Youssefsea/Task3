import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

const categories = [
  'مقبلات', 'أطباق رئيسية', 'بيتزا', 'برجر', 'سندويتشات',
  'مشويات', 'سلطات', 'شوربات', 'مشروبات', 'حلويات',
];

interface AddDishFormData {
  name: string;
  description: string;
  price: string;
  preparationTime: string|number;
  category: string;
  images: File[];
}

@Component({
  selector: 'app-add-dish-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen) {
      <div class="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" (click)="handleClose()"></div>

      <div class="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
        <div
          class="bg-white rounded-none sm:rounded-2xl w-full h-full sm:h-auto sm:max-w-140 max-h-screen sm:max-h-[90vh] flex flex-col"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
            <h2 class="text-xl font-bold text-[#1A1A1A]">إضافة طبق جديد</h2>
            <button (click)="handleClose()" class="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors">
              <span class="text-[#6B7280]">✕</span>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <form (ngSubmit)="handleSubmit()" class="space-y-5">
              <div>
                <label class="block text-sm font-semibold text-[#1A1A1A] mb-1">صور الطبق *</label>
                <p class="text-xs text-[#9CA3AF] mb-2">يمكنك رفع حتى 5 صور</p>

                <div
                  (drop)="handleDrop($event)"
                  (dragover)="handleDragOver($event)"
                  (click)="fileInput.click()"
                  [class]="'border-2 border-dashed rounded-xl h-40 flex flex-col items-center justify-center cursor-pointer transition-colors ' +
                    (errors()['images']
                      ? 'border-[#EF4444] bg-[#FEE2E2]'
                      : 'border-[#E5E7EB] bg-[#F8FAFC] hover:border-[#E5A04D] hover:bg-[#FEF3E2]')"
                >
                  <span class="text-3xl text-[#9CA3AF] mb-2">⬆️</span>
                  <p class="text-sm text-[#6B7280] mb-1">اسحب الصور هنا</p>
                  <p class="text-xs text-[#E5A04D] underline">أو انقر للاختيار</p>
                </div>

                <input
                  #fileInput
                  type="file"
                  accept="image/*"
                  multiple
                  (change)="handleFileChange($event)"
                  class="hidden"
                />

                @if (errors()['images']) {
                  <p class="text-xs text-[#EF4444] mt-1">{{ errors()['images'] }}</p>
                }

                @if (previews().length > 0) {
                  <div class="flex gap-2 mt-3 flex-wrap">
                    @for (preview of previews(); track $index) {
                      <div class="relative group">
                        <img [src]="preview" [alt]="'Preview ' + ($index + 1)" class="w-20 h-20 object-cover rounded-lg" />
                        <button
                          type="button"
                          (click)="removeImage($index)"
                          class="absolute -top-2 -right-2 p-1 bg-[#EF4444] text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                        >✕</button>
                      </div>
                    }
                  </div>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-[#1A1A1A] mb-2">اسم الطبق *</label>
                <input
                  type="text"
                  [ngModel]="formData().name"
                  (ngModelChange)="updateField('name', $event)"
                  name="name"
                  placeholder="مثال: بيتزا مارجريتا"
                  [class]="'w-full h-11 px-4 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all ' +
                    (errors()['name'] ? 'border-[#EF4444] focus:ring-[#EF4444]/20' : 'border-[#E5E7EB] focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]')"
                />
                @if (errors()['name']) {
                  <p class="text-xs text-[#EF4444] mt-1">{{ errors()['name'] }}</p>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-[#1A1A1A] mb-2">وصف الطبق</label>
                <textarea
                  [ngModel]="formData().description"
                  (ngModelChange)="updateDescription($event)"
                  name="description"
                  placeholder="وصف مختصر للطبق ومكوناته..."
                  rows="4"
                  class="w-full px-4 py-3 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D] resize-none"
                ></textarea>
                <p class="text-xs text-[#9CA3AF] mt-1 text-left">{{ formData().description.length }}/500</p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-semibold text-[#1A1A1A] mb-2">السعر *</label>
                  <div class="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      [ngModel]="formData().price"
                      (ngModelChange)="updateField('price', $event)"
                      name="price"
                      placeholder="0"
                      [class]="'w-full h-11 px-4 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all ' +
                        (errors()['price'] ? 'border-[#EF4444] focus:ring-[#EF4444]/20' : 'border-[#E5E7EB] focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]')"
                    />
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#9CA3AF]">ج.م</span>
                  </div>
                  @if (errors()['price']) {
                    <p class="text-xs text-[#EF4444] mt-1">{{ errors()['price'] }}</p>
                  }
                </div>

                <div>
                  <label class="block text-sm font-semibold text-[#1A1A1A] mb-2">وقت التحضير</label>
                  <div class="relative">
                    <input
                      type="number"
                      min="0"
                      [ngModel]="formData().preparationTime"
                      (ngModelChange)="updateField('preparationTime', $event)"
                      name="preparationTime"
                      placeholder="20"
                      class="w-full h-11 px-4 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]"
                    />
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#9CA3AF]">دقيقة</span>
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold text-[#1A1A1A] mb-2">التصنيف *</label>
                <select
                  [ngModel]="formData().category"
                  (ngModelChange)="updateField('category', $event)"
                  name="category"
                  [class]="'w-full h-11 px-4 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-all ' +
                    (errors()['category'] ? 'border-[#EF4444] focus:ring-[#EF4444]/20' : 'border-[#E5E7EB] focus:ring-[#E5A04D]/20 focus:border-[#E5A04D]')"
                >
                  <option value="">اختر التصنيف</option>
                  @for (cat of categories; track cat) {
                    <option [value]="cat">{{ cat }}</option>
                  }
                </select>
                @if (errors()['category']) {
                  <p class="text-xs text-[#EF4444] mt-1">{{ errors()['category'] }}</p>
                }
              </div>
            </form>
          </div>

          <div class="flex items-center justify-end gap-3 p-6 border-t border-[#E5E7EB]">
            <button
              (click)="handleClose()"
              [disabled]="loading()"
              class="px-6 py-3 border border-[#E5E7EB] text-[#6B7280] rounded-xl hover:bg-[#F3F4F6] transition-colors disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              (click)="handleSubmit()"
              [disabled]="loading()"
              class="px-8 py-3 bg-[#E5A04D] text-white rounded-xl hover:bg-[#D4903D] transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              @if (loading()) {
                <div class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>جاري الحفظ...</span>
              } @else {
                <span>حفظ الطبق</span>
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AddDishModalComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() add = new EventEmitter<AddDishFormData>();

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
  get fileInput(): HTMLInputElement {
    return this.fileInputRef.nativeElement;
  }

  categories = categories;

  formData = signal({
    name: '',
    description: '',
    price: '',
    preparationTime: '',
    category: '',
  });
  images = signal<File[]>([]);
  previews = signal<string[]>([]);
  loading = signal(false);
  errors = signal<Record<string, string>>({});

  updateField(field: 'name' | 'price' | 'preparationTime' | 'category', value: string): void {
    this.formData.update((f) => ({ ...f, [field]: value }));
  }

  updateDescription(value: string): void {
    if (value.length <= 500) {
      this.formData.update((f) => ({ ...f, description: value }));
    }
  }

  private addFiles(files: File[]): void {
    if (this.images().length + files.length > 5) {
      this.errors.update((e) => ({ ...e, images: 'يمكنك رفع 5 صور كحد أقصى' }));
      return;
    }

    this.images.update((imgs) => [...imgs, ...files]);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        this.previews.update((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    this.errors.update((e) => ({ ...e, images: '' }));
  }

  handleFileChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.addFiles(Array.from(input.files || []));
  }

  handleDrop(e: DragEvent): void {
    e.preventDefault();
    this.addFiles(Array.from(e.dataTransfer?.files || []));
  }

  handleDragOver(e: DragEvent): void {
    e.preventDefault();
  }

  removeImage(index: number): void {
    this.images.update((imgs) => imgs.filter((_, i) => i !== index));
    this.previews.update((prevs) => prevs.filter((_, i) => i !== index));
  }

  private validate(): boolean {
    const data = this.formData();
    const newErrors: Record<string, string> = {};

    if (!data.name.trim()) newErrors['name'] = 'اسم الطبق مطلوب';
    if (!data.price || parseFloat(data.price) <= 0) newErrors['price'] = 'السعر مطلوب ويجب أن يكون أكبر من صفر';
    if (!data.category) newErrors['category'] = 'التصنيف مطلوب';
    if (this.images().length === 0) newErrors['images'] = 'يجب رفع صورة واحدة على الأقل';

    this.errors.set(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async handleSubmit(): Promise<void> {
    if (!this.validate()) return;

    this.loading.set(true);
    try {
      await this.add.emit({ ...this.formData(), images: this.images() });
      this.resetForm();
      this.close.emit();
    } finally {
      this.loading.set(false);
    }
  }

  handleClose(): void {
    this.resetForm();
    this.close.emit();
  }

  private resetForm(): void {
    this.formData.set({ name: '', description: '', price: '', preparationTime: '', category: '' });
    this.images.set([]);
    this.previews.set([]);
    this.errors.set({});
  }
}
