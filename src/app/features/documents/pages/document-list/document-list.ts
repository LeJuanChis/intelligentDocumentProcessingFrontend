import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

type documentStatus = 'completed' | 'processing' | 'failed';

type statusFilter = documentStatus | 'all';
type categoryFilter = 'all' | 'invoice' | 'contract' | 'receipt' | 'purchase_order' | 'other';

type sortOrder = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

interface DocumentItem {
  id: string;
  name: string;
  category: Exclude<categoryFilter, 'all'> | null;
  status: documentStatus;
  size: number;
  pages: number | null;
  confidence: number | null;
  uploadedAt: string;
}

@Component({
  selector: 'app-document-list',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './document-list.html',
  styleUrl: './document-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentList {
  readonly searchTerm = signal('');
  readonly statusFilter = signal<statusFilter>('all')
  readonly categoryFilter = signal<categoryFilter>('all');
  readonly sortOrder = signal<sortOrder>('newest');
  readonly currentPage = signal(1);
  readonly pageSize = signal(5);

  readonly selectedDocument = signal<DocumentItem | null>(null);

  readonly documents = signal<DocumentItem[]>([
      {
      id: '1',
      name: 'Invoice_December.pdf',
      category: 'invoice',
      status: 'completed',
      size: 245760,
      pages: 3,
      confidence: 0.96,
      uploadedAt: '2026-12-21T10:00:00',
    },
    {
      id: '2',
      name: 'Service_Agreement.pdf',
      category: 'contract',
      status: 'completed',
      size: 1048576,
      pages: 12,
      confidence: 0.93,
      uploadedAt: '2026-12-20T14:30:00',
    },
    {
      id: '3',
      name: 'Purchase_Order.pdf',
      category: null,
      status: 'processing',
      size: 512000,
      pages: null,
      confidence: null,
      uploadedAt: '2026-12-19T09:15:00',
    },
    {
      id: '4',
      name: 'Payment_Receipt.pdf',
      category: 'receipt',
      status: 'completed',
      size: 184320,
      pages: 1,
      confidence: 0.98,
      uploadedAt: '2026-12-18T11:20:00',
    },
    {
      id: '5',
      name: 'Employment_Contract.pdf',
      category: 'contract',
      status: 'completed',
      size: 842000,
      pages: 9,
      confidence: 0.91,
      uploadedAt: '2026-12-17T16:45:00',
    },
    {
      id: '6',
      name: 'Supplier_Invoice.pdf',
      category: null,
      status: 'failed',
      size: 2048000,
      pages: null,
      confidence: null,
      uploadedAt: '2026-12-16T08:00:00',
    },
    {
      id: '7',
      name: 'Office_Equipment_Order.pdf',
      category: 'purchase_order',
      status: 'completed',
      size: 389120,
      pages: 2,
      confidence: 0.95,
      uploadedAt: '2026-12-15T13:10:00',
    },
    {
      id: '8',
      name: 'Legal_Notice.pdf',
      category: 'other',
      status: 'completed',
      size: 163840,
      pages: 4,
      confidence: 0.78,
      uploadedAt: '2026-12-14T10:30:00',
    },
  ]);


  readonly totalDocuments = computed(() => this.documents().length);

  readonly completedDocuments = computed(() => 
    this.documents().filter(doc => doc.status === 'completed').length
  );

  readonly processingDocuments = computed(() => 
    this.documents().filter(doc => doc.status === 'processing').length
  );

  readonly failedDocuments = computed(() => 
    this.documents().filter(doc => doc.status === 'failed').length
  );


  readonly filteredDocuments = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    const sort = this.sortOrder();

    const result = this.documents().filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(search);
      const matchesStatus = status === 'all' || doc.status === status;
      const matchesCategory = category === 'all' || doc.category === category;

      return matchesSearch && matchesStatus && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sort === 'name-asc') {
        return a.name.localeCompare(b.name);
      }else if (sort === 'name-desc') {
        return b.name.localeCompare(a.name);
      }

      const dateA = new Date(a.uploadedAt).getTime();
      const dateB = new Date(b.uploadedAt).getTime();

      return sort === 'newest' ? dateB - dateA : dateA - dateB;
    });
  });


  readonly totalPages = computed(() => 
    Math.max(1, Math.ceil(this.filteredDocuments().length / this.pageSize()))
  );

  readonly paginatedDocuments = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();

    return this.filteredDocuments().slice(start, start + this.pageSize());
  });

  readonly paginationStart = computed(() => 
    this.filteredDocuments().length === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1
  );

  readonly paginationEnd = computed(() => 
    Math.min(this.currentPage() * this.pageSize(), this.filteredDocuments().length)
  );

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value
    this.statusFilter.set(value as statusFilter);
    this.currentPage.set(1);
  }

  onCategoryChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value
    this.categoryFilter.set(value as categoryFilter);
    this.currentPage.set(1);
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value
    this.sortOrder.set(value as sortOrder);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.categoryFilter.set('all');
    this.sortOrder.set('newest');
    this.currentPage.set(1);
  }

  nextPage(): void {
    this.currentPage.update(page => 
      Math.min(page + 1, this.totalPages())
    );
  }

  previousPage(): void {
    this.currentPage.update(page => Math.max(1, page -1));
  }

  openDetails(document: DocumentItem): void {
    this.selectedDocument.set(document);
  }

  closeDetails(): void {
    this.selectedDocument.set(null);
  }

  categoryLabel(category: DocumentItem['category'] | null): string {
    const labels: Record<Exclude<categoryFilter, 'all'>, string> = 
    {
      invoice: 'Invoice',
      contract: 'Contract',
      receipt: 'Receipt',
      purchase_order: 'Purchase Order',
      other: 'Other',
    };
    return category ? labels[category] : 'Not classified';
  }

  formatSize(bytes: number): string {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

}
