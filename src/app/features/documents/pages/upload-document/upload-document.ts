import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type uploadStatus = 'selected' | 'uploading' | 'queued';

interface UploadItem {
  id: string;
  file: File;
  progress: number;
  status: uploadStatus;
}

@Component({
  selector: 'app-upload-document',
  imports: [RouterLink],
  templateUrl: './upload-document.html',
  styleUrl: './upload-document.css',
})

export class UploadDocument {
  private readonly destroyRef = inject(DestroyRef);

  readonly maxFileSize = 10 * 1024 * 1024; // 10 MB
  readonly maxFiles = 10;

  readonly files = signal<UploadItem[]>([]);
  readonly dragging = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly isUploading = computed(() => 
    this.files().some(item => item.status === 'uploading')
  );

  readonly selectedCount = computed(() => 
    this.files().filter(item => item.status === 'selected').length
  );

  readonly queuedCount = computed(() => 
    this.files().filter(item => item.status === 'queued').length
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const timer of this.timers) {
        clearInterval(timer);
      }
    });
  }

  private readonly timers = new Set<ReturnType<typeof setInterval>>();

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files) {
      this.addFiles(Array.from(input.files));
    }

    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragging.set(false);

    if (event.dataTransfer?.files) {
      this.addFiles(Array.from(event.dataTransfer.files));
    }
  }

  private addFiles(newFiles: File[]): void {
    this.errorMessage.set(null);

    const errors: string[] = [];

    const accepted: UploadItem[] = [];

    const existing = new Set(
      this.files().map(item => this.fileKey(item.file))
    );

    for (const file of newFiles) {
      if (this.files().length + accepted.length >= this.maxFiles) {
        errors.push(`Cannot add more than ${this.maxFiles} files per batch.`);
        break;
      }

      const ifPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      
      if (!ifPdf) {
        errors.push(`File "${file.name}" is not a PDF.`);
        continue;
      }

      if (file.size === 0) {
        errors.push(`File "${file.name}" is empty.`);
        continue;
      }

      if (file.size > this.maxFileSize) {
        errors.push(`File "${file.name}" exceeds the maximum size of 10 MB.`);
        continue;
      }

      const key = this.fileKey(file);

      if (existing.has(key)) {
        errors.push(`File "${file.name}" is already selected.`);
        continue;
      }

      existing.add(key);

      accepted.push({
        id: crypto.randomUUID(),
        file,
        progress: 0,
        status: 'selected',
      });
    
    }

    this.files.update(current => [...current, ...accepted]);

    if (errors.length > 0) {
      this.errorMessage.set(errors.join(' '));
    }
  }

  private fileKey(file: File): string {
    return `${file.name}-${file.size}-${file.lastModified}`;
  }

  removeFile(id: string): void {
    this.files.update(current => current.filter(item => item.id !== id || item.status !== 'uploading'));
  }

  clearFiles(): void {
    if (this.isUploading()) {
      return;
    }

    this.files.set([]);
    this.errorMessage.set(null);
  }

  startUpload(): void {
    if (this.isUploading() || this.selectedCount() === 0) {
      return;
    }

    this.errorMessage.set(null);

    const ids = this.files().filter(item => item.status === 'selected').map(item => item.id);

    this.files.update(current => 
      current.map(item => 
        ids.includes(item.id) ? { ...item, status: 'uploading', progress: 0 } : item
      )
    );






    // DEMO
    const timer = setInterval(() => {
      this.files.update(current =>
        current.map(item => {
          if (!ids.includes(item.id) || item.status !== 'uploading') {
            return item;
          }

          const progress = Math.min(item.progress + 10, 100);

          return {
            ...item,
            progress,
            status: progress === 100 ? 'queued' : 'uploading',
          };
        })
      );

      const finished = this.files().every(item =>
        !ids.includes(item.id) || item.status !== 'uploading'
      );

      if (finished) {
        clearInterval(timer);
        this.timers.delete(timer);
      }
    }, 180);

    this.timers.add(timer);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  
  }

}
