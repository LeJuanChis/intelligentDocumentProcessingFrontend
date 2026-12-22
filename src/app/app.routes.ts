import { Routes } from '@angular/router';

export const routes: Routes = [
        {
                path: 'dashboard',
                loadComponent: () =>
                        import('./features/dashboard/pages/dashboard/dashboard').then(m => m.Dashboard),
                
        },
        {
                path: '',
                pathMatch: 'full',
                redirectTo: 'dashboard',
        },
        {
                path: 'documents',
                loadComponent: () => 
                        import('./features/documents/pages/document-list/document-list').then(m => m.DocumentList),
        },
        {
                path: 'documents/upload',
                loadComponent: () => 
                        import('./features/documents/pages/upload-document/upload-document').then(m => m.UploadDocument),
        }
];
