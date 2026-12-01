import { mockDocumentService } from './mockDocumentService.js';
import { createApiDocumentService } from './apiDocumentService.js';

const source = import.meta.env.VITE_DATA_SOURCE ?? 'mock';

function selectService() {
    if (source === 'mock') return mockDocumentService;
    if (source === 'api') {
        return createApiDocumentService(import.meta.env.VITE_API_BASE_URL);
    }
    throw new Error(`Unsupported data source: ${source}`);
}

export const documentsService = selectService();
export const dataSourceMode = source;
