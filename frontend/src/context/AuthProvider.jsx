import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [tokenEntrada, setTokenEntrada] = useState('');
    const [tokenSaida, setTokenSaida] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuthAndGetTokens = async () => {
            try {
                const authRes = await fetch('http://localhost:3000/api/auth/check', { credentials: 'include' });
                const authData = await authRes.json();

                if (authData.authenticated) {
                    setUser({ nome: authData.user, tipo: authData.tipo });

                    if (['o', 'a'].includes(authData.tipo)) {
                        const tokensRes = await fetch('http://localhost:3000/api/auth/tokens', { credentials: 'include' });
                        const tokensData = await tokensRes.json();
                        setTokenEntrada(tokensData.tokenEntrada || '');
                        setTokenSaida(tokensData.tokenSaida || '');
                    }
                } else {
                    setUser(null);
                    if (location.pathname !== '/vagas') navigate('/');
                }
            } catch (error) {
                console.error("Falha na verificação de autenticação:", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuthAndGetTokens();
    }, [navigate]);

    const value = {
        user,
        tokenEntrada,
        tokenSaida,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};