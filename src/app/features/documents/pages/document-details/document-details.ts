import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { DocumentDetailsModel, DocumentField } from '../../models/document-detail.model';

import { MOCK_DOCUMENT_DETAILS } from '../../models/mock-document-details';



@Component({
  selector: 'app-document-details',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './document-details.html',
  styleUrl: './document-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentDetails {
  private readonly route = inject(ActivatedRoute);

  readonly documentId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') }
  );

  readonly verifiedFieldIds = signal<string[]>([]);

  readonly document = computed<DocumentDetailsModel | null>(() => {
    const id = this.documentId();

    return id ? MOCK_DOCUMENT_DETAILS[id] ?? null : null;
  });

  readonly fields = computed<DocumentField[]>(() => {
    const doc = this.document();

    if (!doc) return [];

    return doc.fields.map(field => ({
      ...field,
      verifies: this.verifiedFieldIds().includes(field.id),
    }));
  });

  readonly verifiedCount = computed(() => {
    this.fields().filter(field => field.verified).length;
  });

  readonly confidencePercent = computed(() => {
    const confidence = this.document()?.confidence;

    return confidence === null || confidence === undefined ? null : Math.round(confidence * 100);
  });

  readonly hasDemoPdf = computed(() => this.documentId() === '1');

  toggleVerified(fieldId: string): void {
    this.verifiedFieldIds.update(current => 
      current.includes(fieldId) ? current.filter(id => id !== fieldId) : [...current, fieldId]
    );
  }

  formatSize(bytes: number): string {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

}
