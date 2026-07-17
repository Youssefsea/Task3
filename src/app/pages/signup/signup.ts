import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-signup',
  imports: [RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  readonly accounts = [
    {
      type: 'customer',
      emoji: '👤',
      title: 'زبون',
      description: 'اطلب أكلك المفضل من أفضل المطاعم القريبة منك',
      features: ['تصفح المطاعم', 'اطلب واتوصل', 'تابع طلبك'],
      gradient: 'account-card--customer',
    },
    {
      type: 'vendor',
      emoji: '🏪',
      title: 'مطعم / بائع',
      description: 'سجّل مطعمك واستقبل طلبات من العملاء',
      features: ['لوحة تحكم', 'إدارة الأطباق', 'تتبع الطلبات'],
      gradient: 'account-card--vendor',
    },
  ] as const;
}
