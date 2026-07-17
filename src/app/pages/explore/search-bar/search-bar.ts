// search-bar.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search } from 'lucide-angular';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './search-bar.html',
})
export class SearchBar {
  readonly SearchIcon = Search;

  @Input() searchQuery = '';
  @Output() searchQueryChange = new EventEmitter<string>();
}
