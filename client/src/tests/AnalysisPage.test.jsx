import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AnalysisPage from '../pages/AnalysisPage';
import { vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

// Mock components
vi.mock('../components/Navbar', () => ({ default: () => <div data-testid="navbar">Navbar</div> }));
vi.mock('../components/FileUpload', () => ({ default: ({ onUploadSuccess }) => <button onClick={() => onUploadSuccess({ document: { _id: 'new1', documentName: 'New Doc' }, bill: {} })}>Mock Upload</button> }));
vi.mock('../components/AnalysisResult', () => ({ default: ({ document }) => <div data-testid="analysis-result">{document.documentName} Result</div> }));

describe('AnalysisPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders header and upload component by default', () => {
        render(
            <MemoryRouter initialEntries={['/analysis']}>
                <AnalysisPage />
            </MemoryRouter>
        );
        expect(screen.getByText('Analyse & Auswertung')).toBeInTheDocument();
        expect(screen.getByText('Mock Upload')).toBeInTheDocument();
    });

    it('fetches document if docId is present in URL', async () => {
        const mockDoc = { _id: 'd1', documentName: 'Test Doc', bill: {} };
        axios.get.mockResolvedValueOnce({ data: mockDoc });

        render(
            <MemoryRouter initialEntries={['/analysis?docId=d1']}>
                <AnalysisPage />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(axios.get).toHaveBeenCalledWith('/api/documents/d1');
            expect(screen.getByText('Test Doc')).toBeInTheDocument();
            expect(screen.getByTestId('analysis-result')).toBeInTheDocument();
        });
    });

    it('handles successful upload', async () => {
        render(
            <MemoryRouter initialEntries={['/analysis']}>
                <AnalysisPage />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByText('Mock Upload'));

        expect(screen.getByText('New Doc')).toBeInTheDocument();
        expect(screen.getByTestId('analysis-result')).toBeInTheDocument();
    });

    it('handles delete action', async () => {
        const mockDoc = { _id: 'd1', documentName: 'Doc to delete', bill: {} };
        axios.get.mockResolvedValueOnce({ data: mockDoc });
        axios.delete.mockResolvedValueOnce({});
        vi.spyOn(window, 'confirm').mockReturnValue(true);

        render(
            <MemoryRouter initialEntries={['/analysis?docId=d1']}>
                <AnalysisPage />
            </MemoryRouter>
        );

        await waitFor(() => expect(screen.getByText('Doc to delete')).toBeInTheDocument());

        fireEvent.click(screen.getByText('Löschen'));

        await waitFor(() => {
            expect(axios.delete).toHaveBeenCalledWith('/api/documents/d1');
        });
    });
});
