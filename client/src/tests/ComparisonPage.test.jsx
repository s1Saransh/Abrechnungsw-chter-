import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ComparisonPage from '../pages/ComparisonPage';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

// Mock Navbar
vi.mock('../components/Navbar', () => ({
    default: () => <div data-testid="navbar">Navbar</div>
}));

describe('ComparisonPage', () => {
    const mockUser = { username: 'testuser' };

    const renderPage = () => {
        render(
            <AuthContext.Provider value={{ user: mockUser }}>
                <MemoryRouter>
                    <ComparisonPage />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays message when less than 2 documents found', async () => {
        axios.get.mockResolvedValueOnce({ data: [{ _id: '1', documentName: 'Doc 1', bill: { _id: 'b1' } }] });
        renderPage();
        await waitFor(() => {
            expect(screen.getByText(/Sie benötigen mindestens zwei analysierte Dokumente/i)).toBeInTheDocument();
        });
    });

    it('allows comparison when 2 docs of same type are selected', async () => {
        const mockDocs = [
            { _id: 'd1', documentName: 'Bill 2023', bill: { _id: 'b1', year: 2023, billType: 'hausgeld' } },
            { _id: 'd2', documentName: 'Bill 2022', bill: { _id: 'b2', year: 2022, billType: 'hausgeld' } }
        ];
        axios.get.mockResolvedValueOnce({ data: mockDocs });
        axios.post.mockResolvedValueOnce({
            data: {
                flaggedCount: 1,
                comparison: [{ category: 'Heating', previousYear: 100, currentYear: 120, deviationPercent: 20, flagged: true }]
            }
        });

        renderPage();

        await waitFor(() => {
            // Use regex to match text across potential line breaks
            expect(screen.getAllByText(/Bill 2023/i).length).toBeGreaterThan(0);
        });

        const selects = screen.getAllByRole('combobox');
        fireEvent.change(selects[0], { target: { value: 'b1' } });
        fireEvent.change(selects[1], { target: { value: 'b2' } });

        const compareBtn = screen.getByRole('button', { name: /Vergleichen/i });
        fireEvent.click(compareBtn);

        await waitFor(() => {
            expect(screen.getByText('Vergleichsergebnis')).toBeInTheDocument();
            expect(screen.getByText(/1 Abweichungen/i)).toBeInTheDocument();
            expect(screen.getByText('Heating')).toBeInTheDocument();
        });
    });
});
