import { useState } from 'react';

export const useAddGame = () => {
    const [loading, setLoading] = useState(null);
    const [error, setError] = useState(null);

    const addGame = async (url, Week, gameTime, team1, team2) => {
        try {
            setLoading(true);
            setError(null);

            const data = {
                "Week" : Week,
                "gameTime" : gameTime,
                "team1" : team1,
                "team2" : team2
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

    return { addGame, loading, error };
};