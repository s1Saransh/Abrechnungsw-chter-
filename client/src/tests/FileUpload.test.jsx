import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FileUpload from '../components/FileUpload';
import { vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

describe('FileUpload Component', () => {
    const mockOnUploadSuccess = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        axios.get.mockResolvedValue({ data: [] });
    });

    it('renders and fetches properties', async () => {
        const props = [{ _id: 'p1', name: 'Home' }];
        axios.get.mockResolvedValueOnce({ data: props });

        render(<FileUpload onUploadSuccess={mockOnUploadSuccess} />);

        await waitFor(() => {
            expect(screen.getByText('Home')).toBeInTheDocument();
        });
    });

    it('handles file selection and upload', async () => {
        axios.post.mockResolvedValueOnce({ data: { message: 'Upload success', docId: '123' } });
        const { container } = render(<FileUpload onUploadSuccess={mockOnUploadSuccess} />);

        const file = new File(['dummy content'], 'test.pdf', { type: 'application/pdf' });
        const fileInput = container.querySelector('input[type="file"]');

        fireEvent.change(fileInput, { target: { files: [file] } });

        expect(screen.getByText('Analysiere Dokument...')).toBeInTheDocument();

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith('/api/documents/upload', expect.any(FormData), expect.any(Object));
            expect(screen.getByText('Upload success')).toBeInTheDocument();
            expect(mockOnUploadSuccess).toHaveBeenCalledWith({ message: 'Upload success', docId: '123' });
        });
    });

    it('displays error message on failure', async () => {
        axios.post.mockRejectedValueOnce({ response: { data: { message: 'Upload failed' } } });
        const { container } = render(<FileUpload onUploadSuccess={mockOnUploadSuccess} />);

        const file = new File(['dummy content'], 'test.pdf', { type: 'application/pdf' });
        const fileInput = container.querySelector('input[type="file"]');

        fireEvent.change(fileInput, { target: { files: [file] } });

        await waitFor(() => {
            expect(screen.getByText('Upload failed')).toBeInTheDocument();
        });
    });
});
