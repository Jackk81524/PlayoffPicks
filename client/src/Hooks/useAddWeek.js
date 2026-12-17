import { useState } from 'react';

export const useAddWeek = () => {
    const [loading, setLoading] = useState(null);
    const [error, setError] = useState(null);

    const addWeek = async (url, Week, startTime) => {
        try {
            setLoading(true);
            setError(null);

            const data = {
                "Week" : Week,
                "startTime" : startTime,
            }

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' // Indicate that the body content is JSON
                    },
                    body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }


            return true;
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    return { addWeek, loading, error };
};