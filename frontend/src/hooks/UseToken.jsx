import { useState } from 'react';

export default function useToken() {
    const getToken = () => {
        const itemStr = localStorage.getItem('token');

        if (!itemStr) {
            return null;
        }

        const item = JSON.parse(itemStr);
        const now = new Date();


        if (now.getTime() > item.expiry) {

            localStorage.removeItem('token');
            return null;
        }

        return item.token;
    };

    const [token, setToken] = useState(getToken());

    const saveToken = (userToken) => {
        const now = new Date();


        const item = {
            token: userToken.token,
            expiry: now.getTime() + (5 * 60 * 60 * 1000),
        }

        localStorage.setItem('token', JSON.stringify(item));
        setToken(userToken.token);
    };

    return {
        setToken: saveToken,
        token
    }
}