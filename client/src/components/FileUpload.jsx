import React, { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ onUploadSuccess }) => {
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [billType, setBillType] = useState('hausgeld'); // Default to Hausgeldabrechnung

    // Bill type options
    const billTypes = [
        { value: 'hausgeld', label: 'Hausgeldabrechnung', description: 'Wohneigentum Betriebskosten' },
        { value: 'heizung', label: 'Heizkostenabrechnung', description: 'Heizung & Warmwasser' },
        { value: 'energie', label: 'Energieabrechnung', description: 'Strom, Gas, Wasser' },
        { value: 'nebenkosten', label: 'Nebenkostenabrechnung', description: 'Miet-Nebenkosten' }
    ];

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file) => {
        setSelectedFile(file);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('billType', billType); // Send bill type to backend

        setUploading(true);
        setMessage('');

        try {
            const res = await axios.post('/api/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setMessage('Datei erfolgreich hochgeladen und verarbeitet!');
            onUploadSuccess(res.data);
            setSelectedFile(null);
        } catch (err) {
            console.error(err);
            setMessage(err.response?.data?.message || 'Fehler beim Hochladen der Datei.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dokument hochladen</h3>

            {/* Bill Type Selector */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Abrechnungstyp auswählen
                </label>
                <div className="grid grid-cols-2 gap-3">
                    {billTypes.map((type) => (
                        <button
                            key={type.value}
                            type="button"
                            onClick={() => setBillType(type.value)}
                            className={`p-3 rounded-lg border-2 text-left transition-all ${billType === type.value
                                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                                    : 'border-gray-200 hover:border-gray-300 bg-white'
                                }`}
                        >
                            <span className={`block font-medium ${billType === type.value ? 'text-blue-700' : 'text-gray-900'}`}>
                                {type.label}
                            </span>
                            <span className="block text-xs text-gray-500 mt-0.5">
                                {type.description}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <form onDragEnter={handleDrag} onSubmit={(e) => e.preventDefault()}>
                <div
                    className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${dragActive
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                        }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={handleChange}
                    />

                    <label htmlFor="file-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center space-y-3">
                            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-gray-700">
                                    {dragActive ? 'Datei hier ablegen' : 'Klicken oder Datei hierher ziehen'}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    PDF, PNG, JPG oder JPEG (max. 10MB)
                                </p>
                            </div>
                        </div>
                    </label>
                </div>
            </form>

            {/* Selected File */}
            {selectedFile && !uploading && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-blue-900">{selectedFile.name}</span>
                    </div>
                </div>
            )}

            {/* Uploading State */}
            {uploading && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                        <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <div>
                            <p className="text-sm font-medium text-blue-900">Verarbeite Dokument...</p>
                            <p className="text-xs text-blue-700">OCR & AI Analyse läuft</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Success/Error Message */}
            {message && !uploading && (
                <div className={`mt-4 p-4 rounded-lg ${message.includes('Fehler')
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-green-50 border border-green-200 text-green-700'
                    }`}>
                    <p className="text-sm font-medium">{message}</p>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
