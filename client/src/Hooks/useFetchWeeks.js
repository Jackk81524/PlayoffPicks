import { useCallback, useEffect, useRef, useState } from 'react';

export const useFetchWeeks = (url) => {
    const [weeksData, setWeeksData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const request = useRef(0);
    const refresh = useCallback(async () => {
        const id = ++request.current;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Could not load games.');
            const result = await response.json();
            if (id === request.current) {
                setWeeksData(result.Weeks);
                setError(null);
            }
        } catch (err) {
            if (id === request.current) setError(err.message);
        } finally {
            if (id === request.current) setLoading(false);
        }
    }, [url]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const weeksList = Object.keys(weeksData).sort((a,b) =>
        Date.parse(weeksData[b].startTime) - Date.parse(weeksData[a].startTime));
    return { weeksList, weeksData, loading, error, refresh };
};
