import { render } from '@testing-library/react';
import App from '../App';
import React from 'react';

// Mock AuthContext
vi.mock('../context/AuthContext', async () => {
    const actual = await vi.importActual('../context/AuthContext');
    const mockUser = { username: 'Test User', role: 'tenant' };

    return {
        ...actual,
        AuthProvider: ({ children }) => (
            <actual.AuthContext.Provider value={{
                user: mockUser,
                loading: false,
                login: vi.fn(),
                logout: vi.fn()
            }}>
                {children}
            </actual.AuthContext.Provider>
        )
    };
});

describe('App Component', () => {
    it('renders without crashing', () => {
        render(<App />);
        expect(document.body).toBeDefined();
    });
});
