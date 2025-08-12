import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "../assets/styles/styles.css";

function Menu() {
    const navigate = useNavigate();
    const [auth, setAuth] = useState(null);
    const [usuario, setUsuario] = useState('');
    const [tipo, setTipo] = useState('');
    const [tokenEntrada, setTokenEntrada] = useState('');
    const [tokenSaida, setTokenSaida] = useState('');

    useEffect(() => {
        fetch('http://localhost:3000/api/check-auth', {
            credentials: 'include'
        })
            .then(res => res.json())
            .then(data => {
                if (data.authenticated) {
                    setAuth(true);
                    setUsuario(data.user);
                    setTipo(data.tipo);
                } else {
                    navigate('/');
                }
            });
    }, []);

    if (auth === null) return <p>Verificando autenticação...</p>;
    if (!auth) return null;

    if (['o', 'a'].includes(tipo)) {
        useEffect(() => {
            fetch('http://localhost:3000/api/get-tokens', {
                credentials: 'include'
            })
                .then(res => res.json())
                .then(data => {
                    if (data.tokenEntrada) {
                        setTokenEntrada(data.tokenEntrada);
                    }
                    if (data.tokenSaida) {
                        setTokenSaida(data.tokenSaida);
                    }
                });
        }, []);
    }

    return (
        <>
            <div className="d-flex flex-column flex-shrink-0 p-3 bg-light-subtle" style={{ width: "280px" }} id="sidebar-wide">
                <a href="painel" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto link-dark text-decoration-none">
                    <i className="bi bi-car-front-fill fs-3"> </i>
                    <span className="fs-4 ps-3">Estacionamento</span>
                </a>
                <hr />
                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item">
                        <a href="painel" className={
                            location.pathname === '/painel'
                                ? 'nav-link active'
                                : 'nav-link link-dark'
                        } aria-current="page">
                            <i className="bi bi-house-door fs-6"></i>
                            <span>Home</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="relatorios" className={
                            location.pathname === '/relatorios'
                                ? 'nav-link active'
                                : 'nav-link link-dark'
                        }>
                            <i className="bi bi-speedometer2 fs-6"></i>
                            <span>
                                Relatórios
                            </span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="#" className={
                            location.pathname === '/seiLa'
                                ? 'nav-link active'
                                : 'nav-link link-dark'
                        }>
                            <i className="bi bi-table fs-6"></i>
                            <span>
                                Orders
                            </span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="#" className="nav-link link-dark">
                            <i className="bi bi-grid fs-6"></i>
                            <span>
                                Products
                            </span>
                        </a>
                    </li>
                    {usuario === 'luiz' && (
                        <li className="nav-item">
                            <a href="usuarios" className={
                                location.pathname === '/usuarios'
                                    ? 'nav-link active'
                                    : 'nav-link link-dark'
                            }>
                                <i className="bi bi-people fs-6"></i>
                                <span>
                                    Usuários
                                </span>
                            </a>
                        </li>
                    )}
                </ul>
                <hr />
                <div className="dropdown">
                    <a href="#" className="d-flex align-items-center link-dark text-decoration-none dropdown-toggle" id="dropdownUser2" data-bs-toggle="dropdown" aria-expanded="false">
                        <i className="bi bi-person fs-6"></i>
                        <strong>{(usuario.charAt(0).toUpperCase() + usuario.slice(1))}</strong>
                    </a>
                    <ul className="dropdown-menu text-small shadow" aria-labelledby="dropdownUser2">
                        <li><a className="dropdown-item" href="#">New project...</a></li>
                        <li><a className="dropdown-item" href="#">Settings</a></li>
                        <li><a className="dropdown-item" href="#">Profile</a></li>
                        <li>
                            <hr className="dropdown-divider" />
                        </li>
                        <li><a className="dropdown-item" href="#">Sign out</a></li>
                    </ul>
                </div>
            </div>
            <div className="flex-column flex-shrink-0 bg-light-subtle d-none" style={{ width: "4.5rem" }} id="sidebar-responsive">
                <a href="/" className="d-block p-3 link-dark text-decoration-none text-center" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Icon-only">
                    <i className="bi bi-car-front-fill fs-3"> </i>
                    <span className="visually-hidden">Icon-only</span>
                </a>
                <ul className="nav nav-pills nav-flush flex-column mb-auto text-center">
                    <li className="nav-item">
                        <a href="#" className="nav-link active py-3 border-bottom" aria-current="page" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Home">
                            <i className="bi bi-house-door fs-6"></i>
                        </a>
                    </li>
                    <li>
                        <a href="#" className="nav-link py-3 border-bottom" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Dashboard">
                            <i className="bi bi-speedometer2 fs-6"></i>
                        </a>
                    </li>
                    <li>
                        <a href="#" className="nav-link py-3 border-bottom" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Orders">
                            <i className="bi bi-table fs-6"></i>
                        </a>
                    </li>
                    <li>
                        <a href="#" className="nav-link py-3 border-bottom" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Products">
                            <i className="bi bi-grid fs-6"></i>
                        </a>
                    </li>
                    {usuario === 'luiz' && (
                        <li>
                            <a href="#" className="nav-link py-3 border-bottom" title="" data-bs-toggle="tooltip" data-bs-placement="right" data-bs-original-title="Customers">
                                <i className="bi bi-people fs-6"></i>
                            </a>
                        </li>

                    )}



                </ul>
                <div className="dropdown border-top">
                    <a href="#" className="d-flex align-items-center justify-content-center p-3 link-dark text-decoration-none dropdown-toggle" id="dropdownUser3" data-bs-toggle="dropdown" aria-expanded="false">
                        <img src="https://github.com/mdo.png" alt="mdo" width="24" height="24" className="rounded-circle" />
                    </a>
                    <ul className="dropdown-menu text-small shadow" aria-labelledby="dropdownUser3">
                        <li><a className="dropdown-item" href="#">New project...</a></li>
                        <li><a className="dropdown-item" href="#">Settings</a></li>
                        <li><a className="dropdown-item" href="#">Profile</a></li>
                        <li>
                            <hr className="dropdown-divider" />
                        </li>
                        <li><a className="dropdown-item" href="#">Sign out</a></li>
                    </ul>
                </div>
            </div >
        </>
    )
}



export default Menu