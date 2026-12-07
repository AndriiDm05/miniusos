// Plik z hookiem React do pobierania danych akademickich z backendu, obsługujący stan ładowania, błędy i możliwość ponownego załadowania danych.

import { useEffect, useState } from 'react';

// Hook do pobierania danych akademickich z backendu, przyjmujący funkcję fetchData jako argument, która zwraca Promise z danymi typu T.
export function useAcademicData<T>(fetchData: () => Promise<T>) {
    const [data, setData] = useState<T | null>(null); // Stan przechowujący pobrane dane akademickie, początkowo ustawiony na null
    const [loading, setLoading] = useState(true); // Stan przechowujący informację o tym, czy dane są w trakcie ładowania, początkowo ustawiony na true
    const [error, setError] = useState<string | null>(null); // Stan przechowujący informację o błędzie podczas pobierania danych, początkowo ustawiony na null
    const [reloadKey, setReloadKey] = useState(0); // Klucz do ponownego załadowania danych, zmieniany przy wywołaniu funkcji reload

    const reload = () => {
        setReloadKey(previous => previous + 1);
    }; // Funkcja do ponownego załadowania danych, zmieniająca reloadKey, co powoduje ponowne wywołanie useEffect i pobranie danych

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError(null);

        fetchData()
            .then(result => {
                if (active) {
                    setData(result);
                }
            })
            .catch(error => {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Unknown error'
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [fetchData, reloadKey]); // useEffect do pobierania danych akademickich przy pierwszym renderowaniu komponentu oraz przy zmianie fetchData lub reloadKey, z obsługą anulowania aktualnego żądania, jeśli komponent zostanie odmontowany

    return {
        data,
        loading,
        error,
        reload
    };
}