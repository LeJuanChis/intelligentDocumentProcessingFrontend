
import { DocumentDetailsModel } from './document-detail.model';

export const MOCK_DOCUMENT_DETAILS: Record<string, DocumentDetailsModel> = {
  '1': {
    id: '1',
    name: 'Invoice_December.pdf',
    category: 'Invoice',
    status: 'completed',
    size: 245760,
    pages: 3,
    confidence: 0.96,
    uploadedAt: '2026-12-21T10:00:00',
    fields: [
      {
        id: 'supplier',
        label: 'Supplier',
        value: 'Tech Solutions SAS',
        page: 1,
        confidence: 0.98,
        verified: false,
      },
      {
        id: 'number',
        label: 'Invoice number',
        value: 'FAC-001',
        page: 1,
        confidence: 0.99,
        verified: false,
      },
      {
        id: 'total',
        label: 'Total amount',
        value: '$2,450,000 COP',
        page: 2,
        confidence: 0.96,
        verified: false,
      },
      {
        id: 'due',
        label: 'Due date',
        value: 'Jan 15, 2027',
        page: 2,
        confidence: 0.91,
        verified: false,
      },
    ],
    insights: [
      {
        id: 'i1',
        type: 'info',
        message: 'The invoice contains four extracted fields.',
      },
      {
        id: 'i2',
        type: 'warning',
        message: 'The due date should be verified before payment.',
      },
    ],
  },
  '2': {
    id: '2',
    name: 'Service_Agreement.pdf',
    category: 'Contract',
    status: 'completed',
    size: 1048576,
    pages: 12,
    confidence: 0.93,
    uploadedAt: '2026-12-20T14:30:00',
    fields: [
      {
        id: 'party',
        label: 'Contractor',
        value: 'Tech Solutions SAS',
        page: 1,
        confidence: 0.94,
        verified: false,
      },
      {
        id: 'type',
        label: 'Contract type',
        value: 'Service agreement',
        page: 1,
        confidence: 0.93,
        verified: false,
      },
    ],
    insights: [],
  },
};
