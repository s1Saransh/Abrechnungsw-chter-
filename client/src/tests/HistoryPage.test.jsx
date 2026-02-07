import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HistoryPage from '../pages/HistoryPage';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

// Mock chart.js and react-chartjs-2
vi.mock('react-chartjs-2', () => ({
    Bar: () => <div data-testid="mock-bar-chart">Bar Chart</div>
}));

// Mock Navbar
vi.mock('../components/Navbar', () => ({
    default: () => <div data-testid="navbar">Navbar</div>
}));

describe('HistoryPage', () => {
    const mockUser = { username: 'testuser' };

    const renderPage = () => {
        render(
            <AuthContext.Provider value={{ user: mockUser }}>
                <MemoryRouter>
                    <HistoryPage />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays message when no documents are found', async () => {
        axios.get.mockResolvedValueOnce({ data: [] });
        renderPage();
        await waitFor(() => {
            expect(screen.getByText('Keine Daten verfügbar.')).toBeInTheDocument();
        });
    });

    it('fetches and displays chart when documents exist', async () => {
        const mockDocs = [
            {
                _id: '1',
                documentName: 'Doc 1',
                date: '01.01.2023',
                bill: {
                    abrechnung: {
                        betriebskosten_umlagefaehig: 100,
                        betriebskosten_nicht_umlagefaehig: 50,
                        heizkosten: 200
                    }
                }
            }
        ];
        axios.get.mockResolvedValueOnce({ data: mockDocs });
        renderPage();

        await waitFor(() => {
            expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
        });
    });

    it('changes cost type selecting', async () => {
        axios.get.mockResolvedValueOnce({ data: [] });
        renderPage();
        const select = screen.getByRole('combobox');
        fireEvent.change(select, { target: { value: 'heizkosten' } });
        expect(select.value).toBe('heizkosten');
    });
});
