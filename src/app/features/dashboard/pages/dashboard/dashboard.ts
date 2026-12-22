import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type documentStatus = 'completed' | 'processing' | 'pending' | 'failed';

interface RecentDocument {
  id: string,
  name: string,
  category: string,
  status: documentStatus,
  date: string
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})

export class Dashboard {
  readonly sidebarOpen = signal(false);
  readonly navigation = [
    {label: 'Dashboard', path: '/dashboard', icon: '▦'},
    {label: 'Documents', path: '/documents', icon: '▤'},
    {label: 'Chat', path: '/chat', icon: '✧'},
  ];

  readonly documents = signal<RecentDocument[]>([
    {
      id: '1',
      name: 'Invoice_December.pdf',
      category: 'Invoice',
      status: 'completed',
      date: 'Dec 21, 2026',
    },
    {
      id: '2',
      name: 'Service_Agreement.pdf',
      category: 'Contract',
      status: 'processing',
      date: 'Dec 20, 2026',
    },
    {
      id: '3',
      name: 'Purchase_Order.pdf',
      category: 'Purchase order',
      status: 'failed',
      date: 'Dec 19, 2026',
    },
  ]);

  readonly statistics = signal([
    { label: 'Total Documents', value: '1,284', change: '+12%', icon: '▤' },
    { label: 'Processed', value: '1,102', change: '85.8%', icon: '✓' },
    { label: 'Processing', value: '143', change: 'In progress', icon: '◷' },
    { label: 'Failed', value: '39', change: 'Needs attention', icon: '!' },
  ]);

  readonly activity = signal([
    { day: 'Mon', value: 34 },
    { day: 'Tue', value: 57 },
    { day: 'Wed', value: 48 },
    { day: 'Thu', value: 76 },
    { day: 'Fri', value: 60 },
    { day: 'Sat', value: 92 },
    { day: 'Sun', value: 72 },
  ]);

  readonly completedDocuments = computed(() => 
    this.documents().filter(doc => doc.status === 'completed').length
  );


  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
