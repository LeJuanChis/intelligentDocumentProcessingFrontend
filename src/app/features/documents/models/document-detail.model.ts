export type documentStatus = 'completed' | 'processing' | 'failed';

export interface DocumentField {
        id: string;
        label: string;
        value: string;
        page: number | null;
        confidence: number | null;
        verified: boolean;
}

export interface DocumentInsight {
        id: string;
        type: 'info' | 'warning' | 'success';
        message: string;
}

export interface DocumentDetailsModel {
        id: string;
        name: string;
        category: string | null;
        status: documentStatus;
        size: number;
        pages: number | null;
        confidence: number | null;
        uploadedAt: string;
        fields: DocumentField[];
        insights: DocumentInsight[];
}