import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import{ ActivatedRoute, RouterLink } from '@angular/router';

interface ChatDocument {
  id: string;
  name: string;
  category: string;
  pages: number;
  status: 'completed' | 'processing';
}

interface ChatCitation {
  documentId: string;
  documentName: string;
  page: number;
  excerpt: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  citations: ChatCitation[];
}

@Component({
  selector: 'app-document-chat',
  imports: [RouterLink],
  templateUrl: './document-chat.html',
  styleUrl: './document-chat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class DocumentChat {
  private readonly route = inject(ActivatedRoute);

    readonly documents = signal<ChatDocument[]>([
    {
      id: '1',
      name: 'Invoice_December.pdf',
      category: 'Invoice',
      pages: 3,
      status: 'completed',
    },
    {
      id: '2',
      name: 'Service_Agreement.pdf',
      category: 'Contract',
      pages: 12,
      status: 'completed',
    },
    {
      id: '3',
      name: 'Purchase_Order.pdf',
      category: 'Purchase Order',
      pages: 2,
      status: 'processing',
    },
  ]);

  readonly selectedDocumentId = signal(
    this.getInitialDocumentId()
  );

  readonly question = signal('');

  readonly conversations = signal<Record<string, ChatMessage[]>>({});

  readonly suggestedQuestions = computed(() => {
    switch (this.selectedDocument()?.category) {
      case 'Invoice':
        return [
          'How much do I need to pay?',
          'When is the payment due?',
          'Who is the supplier?',
        ];

      case 'Contract':
        return [
          'What type of contract is this?',
          'Who is the contractor?',
          'What are the main obligations?',
        ];

      default:
        return [];
    }
  });


  readonly selectedDocument = computed<ChatDocument | null>(() => {
    const selectedId = this.selectedDocumentId();

    return this.documents().find(
      document => document.id === selectedId
    ) ?? null;
  });

  readonly messages = computed(
    () => this.conversations()[this.selectedDocumentId()] ?? []
  );

  readonly canSend = computed<boolean>(() => {
    return this.question().trim().length > 0 && this.selectedDocument()?.status === 'completed';
  });

  private getInitialDocumentId(): string {
    const requestedId = this.route.snapshot.queryParamMap.get('documentId');

    if (requestedId === '1' || requestedId === '2') {
      return requestedId;
    }

    return '1';
  }

  onDocumentChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;

    const document = this.documents().find(doc => doc.id === id);

    if (document?.status !== 'completed') {
      return;
    }

    this.selectedDocumentId.set(id);
    this.question.set('');
  }

  onQuestionInput(event: Event): void {
    this.question.set(
      (event.target as HTMLTextAreaElement).value
    );
  }

  askSuggestedQuestion(value: string): void {
    this.question.set(value);
    this.sendMessage();
  }

  onSubmit(event: SubmitEvent): void {
    event.preventDefault();
    this.sendMessage();
  }

  sendMessage(): void {
    if (!this.canSend()) return;

    const document = this.selectedDocument();

    if (!document) return;

    const question = this.question().trim();

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
      citations: [],
    };

    const answer = this.generateDemoAnswer(document, question);

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: answer.content,
      citations: answer.citations,
      createdAt: new Date().toISOString(),
    };

    this.conversations.update(current => ({
      ...current,
      [document.id]: [
        ...(current[document.id] ?? []),
        userMessage,
        assistantMessage,
      ],
    }));
    this.question.set('');
  }


  clearConversation(): void {
    const id = this.selectedDocumentId();

    this.conversations.update(current => ({
      ...current, [id]: []
    }));
  }




  
private generateDemoAnswer(
    document: ChatDocument,
    question: string
  ): Pick<ChatMessage, 'content' | 'citations'> {
    const query = question.toLowerCase();

    // Mock answers only. No PDF is read here.
    if (document.id === '1') {
      if (
        /pay|amount|total|cost|pagar|cuánto|cuanto|valor/.test(query)
      ) {
        return {
          content:
            'The total amount due is $2,450,000 COP.',
          citations: [
            {
              documentId: document.id,
              documentName: document.name,
              page: 2,
              excerpt: 'Total amount: $2,450,000 COP',
            },
          ],
        };
      }

      if (/date|due|deadline|when|fecha|vence|vencimiento/.test(query)) {
        return {
          content:
            'The payment due date is January 15, 2027.',
          citations: [
            {
              documentId: document.id,
              documentName: document.name,
              page: 2,
              excerpt: 'Due date: January 15, 2027',
            },
          ],
        };
      }

      if (/supplier|vendor|provider|proveedor/.test(query)) {
        return {
          content:
            'The supplier is Tech Solutions SAS.',
          citations: [
            {
              documentId: document.id,
              documentName: document.name,
              page: 1,
              excerpt: 'Supplier: Tech Solutions SAS',
            },
          ],
        };
      }
    }

    if (document.id === '2') {
      if (/contract|type|tipo|contrato/.test(query)) {
        return {
          content:
            'This document is classified as a service agreement.',
          citations: [
            {
              documentId: document.id,
              documentName: document.name,
              page: 1,
              excerpt: 'Contract type: Service agreement',
            },
          ],
        };
      }

      if (/contractor|company|party|empresa|contratista/.test(query)) {
        return {
          content:
            'The contractor listed in the demo data is Tech Solutions SAS.',
          citations: [
            {
              documentId: document.id,
              documentName: document.name,
              page: 1,
              excerpt: 'Contractor: Tech Solutions SAS',
            },
          ],
        };
      }
    }

    return {
      content:
        'I cannot answer that question using the available demo data. ' +
        'Once the RAG service is connected, I will search the document ' +
        'and provide an answer supported by relevant passages.',
      citations: [],
    };
  }

}
