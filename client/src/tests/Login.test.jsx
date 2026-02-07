import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';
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

describe('Login Page', () => {
    const mockLogin = vi.fn();

    const renderLogin = () => {
        render(
            <AuthContext.Provider value={{ login: mockLogin }}>
                <MemoryRouter>
                    <Login />
                </MemoryRouter>
            </AuthContext.Provider>
        );
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders login form', () => {
        renderLogin();
        expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Email or Username')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('allows input', () => {
        renderLogin();
        const emailInput = screen.getByPlaceholderText('Email or Username');
        const passwordInput = screen.getByPlaceholderText('••••••••');

        fireEvent.change(emailInput, { target: { value: 'testuser' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });

        expect(emailInput.value).toBe('testuser');
        expect(passwordInput.value).toBe('password123');
    });

    it('submits form calls login', async () => {
        renderLogin();
        const emailInput = screen.getByPlaceholderText('Email or Username');
        const passwordInput = screen.getByPlaceholderText('••••••••');
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        fireEvent.change(emailInput, { target: { value: 'testuser' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith('testuser', 'password123');
        });
    });

    it('displays error on login failure', async () => {
        mockLogin.mockRejectedValueOnce(new Error('Login failed'));
        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('Email or Username'), { target: { value: 'fail' } });
        fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'fail' } });
        fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

        await waitFor(() => {
            expect(screen.getByText('Login failed. Please check your credentials.')).toBeInTheDocument();
        });
    });
});
