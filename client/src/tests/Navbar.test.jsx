import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Navbar Component', () => {
    const mockLogout = vi.fn();

    const renderNavbar = (user) => {
        render(
            <AuthContext.Provider value={{ user, logout: mockLogout }}>
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders logo and basic links for tenant', () => {
        renderNavbar({ username: 'tenantUser', role: 'tenant' });
        expect(screen.getByText('Abrechnungswächter')).toBeInTheDocument();
        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Verlauf')).toBeInTheDocument();
        expect(screen.getByText('Analyse')).toBeInTheDocument();
        expect(screen.getByText('Immobilien')).toBeInTheDocument();
        expect(screen.getByText('Vergleich')).toBeInTheDocument();
        expect(screen.getByText('tenantUser')).toBeInTheDocument();
    });

    it('renders admin link for admin role', () => {
        renderNavbar({ username: 'adminUser', role: 'admin' });
        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
    });

    it('calls logout and navigates on button click', () => {
        renderNavbar({ username: 'user', role: 'tenant' });
        const logoutBtn = screen.getByTitle('Abmelden');
        fireEvent.click(logoutBtn);

        expect(mockLogout).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
});
