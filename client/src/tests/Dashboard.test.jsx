import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios');

// Mock Navbar
vi.mock('../components/Navbar', () => ({
    default: () => <div data-testid="navbar">Navbar</div>
}));

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Dashboard', () => {
    const mockUser = { username: 'Test User', role: 'tenant' };

    const renderDashboard = () => {
        render(
            <AuthContext.Provider value={{ user: mockUser }}>
                <MemoryRouter>
                    <Dashboard />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fetches and displays documents', async () => {
        const mockDocs = [
            { _id: 'd1', documentName: 'Bill 2023', uploadDate: '2023-01-01', bill: true, anomalies: [] },
            { _id: 'd2', documentName: '', originalName: 'scan.pdf', uploadDate: '2023-02-01', bill: false, anomalies: [] }
        ];
        axios.get.mockResolvedValueOnce({ data: mockDocs });

        renderDashboard();

        await waitFor(() => {
            expect(screen.getByText('Bill 2023')).toBeInTheDocument();
            expect(screen.getByText('scan.pdf')).toBeInTheDocument();
            expect(screen.getByText('2 DOKUMENTE')).toBeInTheDocument();
        });
    });

    it('navigates to analysis on document click', async () => {
        const mockDocs = [{ _id: 'd1', documentName: 'Bill 2023', uploadDate: '2023-01-01' }];
        axios.get.mockResolvedValueOnce({ data: mockDocs });

        renderDashboard();

        await waitFor(() => {
            expect(screen.getByText('Bill 2023')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Bill 2023'));
        expect(mockNavigate).toHaveBeenCalledWith('/analysis?docId=d1');
    });

    it('handles delete interaction', async () => {
        const mockDocs = [{ _id: 'd1', documentName: 'Bill To Delete' }];
        axios.get.mockResolvedValueOnce({ data: mockDocs });
        axios.delete.mockResolvedValueOnce({});

        renderDashboard();

        await waitFor(() => {
            expect(screen.getByText('Bill To Delete')).toBeInTheDocument();
        });

        // Click delete icon (mocking bubbling might be tricky, let's find the button)
        const deleteBtn = screen.getByTitle('Dokument löschen');
        fireEvent.click(deleteBtn);

        // Modal should appear
        expect(screen.getByText('Dokument löschen?')).toBeInTheDocument();

        // Confirm delete
        const confirmBtn = screen.getByText('Löschen', { selector: 'button' });
        fireEvent.click(confirmBtn);

        await waitFor(() => {
            expect(axios.delete).toHaveBeenCalledWith('/api/documents/d1');
        });
    });
});
