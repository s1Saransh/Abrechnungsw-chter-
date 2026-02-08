import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register';
import { AuthContext } from '../context/AuthContext';
import { vi } from 'vitest';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Register Page', () => {
    const mockRegister = vi.fn();

    const renderRegister = () => {
        render(
            <AuthContext.Provider value={{ register: mockRegister }}>
                <MemoryRouter>
                    <Register />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders register form', () => {
        renderRegister();
        expect(screen.getByText('Create Account')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('your@email.com')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
    });

    it('allows input and selection', () => {
        renderRegister();
        fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'newuser' } });
        fireEvent.change(screen.getByPlaceholderText('your@email.com'), { target: { value: 'new@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });

        // Select role
        const roleSelect = screen.getByRole('combobox', { name: /Role/i });
        fireEvent.change(roleSelect, { target: { value: 'property_manager' } });
        expect(roleSelect.value).toBe('property_manager');
    });

    it('submits form call register', async () => {
        renderRegister();
        fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'newuser' } });
        fireEvent.change(screen.getByPlaceholderText('your@email.com'), { target: { value: 'new@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });

        // Select role
        const roleSelect = screen.getByRole('combobox', { name: /Role/i });
        fireEvent.change(roleSelect, { target: { value: 'tenant' } }); // Default is tenant

        // Secret Code
        fireEvent.change(screen.getByPlaceholderText('Code für Ihre Rolle eingeben'), { target: { value: 'tenant_secret_789' } });

        fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

        await waitFor(() => {
            expect(mockRegister).toHaveBeenCalledWith('newuser', 'new@example.com', 'password123', 'tenant', 'tenant_secret_789', '');
        });
    });
});
