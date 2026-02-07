import { render, screen } from '@testing-library/react';
import AnalysisResult from '../components/AnalysisResult';

describe('AnalysisResult Component', () => {
    const mockDocument = {
        _id: 'doc123',
        documentName: 'Test Bill.pdf',
        bill: {
            year: 2023,
            abrechnung: {
                // Hausgeld fields
                betriebskosten_umlagefaehig: 100,
                // Heizung fields (New)
                heizkosten_gesamt: 500,
                verbrauchskosten: 300
            },
            anomalies: []
        }
    };

    it('renders document name', () => {
        render(<AnalysisResult document={mockDocument} />);
        expect(screen.getByText('Test Bill.pdf')).toBeInTheDocument();
    });

    it('displays standard hausgeld fields', () => {
        render(<AnalysisResult document={mockDocument} />);
        // Matches "betriebskosten umlagefähig" case-insensitive
        expect(screen.getByText(/betriebskosten umlagefähig/i)).toBeInTheDocument();
        expect(screen.getByText('100,00 €')).toBeInTheDocument();
    });

    it('displays new heizung fields (Bugfix verification)', () => {
        render(<AnalysisResult document={mockDocument} />);
        // 'heizkosten_gesamt' -> "heizkosten gesamt"
        expect(screen.getByText(/heizkosten gesamt/i)).toBeInTheDocument();
        expect(screen.getByText('500,00 €')).toBeInTheDocument();

        // 'verbrauchskosten' -> "verbrauchskosten"
        expect(screen.getByText(/verbrauchskosten/i)).toBeInTheDocument();
        expect(screen.getByText('300,00 €')).toBeInTheDocument();
    });

    it('hides fields with 0 values', () => {
        const docWithZero = {
            ...mockDocument,
            bill: {
                ...mockDocument.bill,
                abrechnung: {
                    heizkosten_gesamt: 0,
                    other_field: 100
                }
            }
        };
        render(<AnalysisResult document={docWithZero} />);
        expect(screen.queryByText(/heizkosten gesamt/i)).not.toBeInTheDocument();
        // 'other_field' -> "other field"
        expect(screen.getByText(/other field/i)).toBeInTheDocument();
    });
});
