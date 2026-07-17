import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="handleClick()"
      [disabled]="disabled"
      class="relative w-[52px] h-7 rounded-full transition-colors duration-200"
      [ngClass]="{
        'bg-[#10B981]': enabled,
        'bg-[#E5E7EB]': !enabled,
        'opacity-50 cursor-not-allowed': disabled,
        'cursor-pointer': !disabled
      }"
    >
      <div
        class="absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-200"
        [ngClass]="enabled ? 'right-0.5' : 'left-0.5'"
      ></div>
    </button>
  `,
})
export class ToggleComponent {
  @Input() enabled = false;
  @Input() disabled = false;
  @Output() enabledChange = new EventEmitter<boolean>();

  handleClick(): void {
    if (this.disabled) return;
    this.enabledChange.emit(!this.enabled);
  }
}
