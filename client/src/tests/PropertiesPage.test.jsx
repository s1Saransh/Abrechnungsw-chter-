import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PropertiesPage from '../pages/PropertiesPage';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios');

// Mock Navbar to simplify test
vi.mock('../components/Navbar', () => ({
    default: () => <div data-testid="navbar">Navbar</div>
}));

describe('PropertiesPage', () => {
    const mockUser = { username: 'testuser', role: 'tenant' };

    const renderPage = () => {
        render(
            <AuthContext.Provider value={{ user: mockUser }}>
                <MemoryRouter>
                    <PropertiesPage />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fetches and displays properties', async () => {
        const mockProperties = [
            { _id: '1', name: 'Prop 1', unitLocation: 'Unit A', miteigentumsanteil: 10, address: { city: 'Berlin' } },
            { _id: '2', name: 'Prop 2', unitLocation: 'Unit B', miteigentumsanteil: 20, address: { city: 'Munich' } }
        ];
        axios.get.mockResolvedValueOnce({ data: mockProperties });

        renderPage();

        expect(screen.getByText('Meine Immobilien')).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText('Prop 1')).toBeInTheDocument();
            expect(screen.getByText('Unit A')).toBeInTheDocument();
            expect(screen.getByText('Prop 2')).toBeInTheDocument();
        });
    });

    it('opens add form and submits new property', async () => {
        axios.get.mockResolvedValueOnce({ data: [] });
        axios.post.mockResolvedValueOnce({ data: { _id: '3', name: 'New Prop', unitLocation: 'New Unit' } });
        // Second fetch after add
        axios.get.mockResolvedValueOnce({ data: [{ _id: '3', name: 'New Prop', unitLocation: 'New Unit' }] });

        renderPage();

        // Open form
        const addButton = screen.getByText('+ Neue Immobilie');
        fireEvent.click(addButton);

        await waitFor(() => {
            expect(screen.getByText('Neue Immobilie hinzufügen')).toBeInTheDocument();
        });

        // Fill form
        fireEvent.change(screen.getByPlaceholderText('z.B. Wohnung Frankfurt'), { target: { value: 'New Prop' } });
        fireEvent.change(screen.getByPlaceholderText('z.B. Wohnung 3, 2. OG'), { target: { value: 'New Unit' } });

        // Submit
        const submitButton = screen.getByText('Hinzufügen');
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith('/api/properties', expect.objectContaining({
                name: 'New Prop',
                unitLocation: 'New Unit'
            }), expect.any(Object));
        });
    });
});
