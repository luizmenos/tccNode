import { useAuth } from '../context/AuthProvider';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

function Menu() {
    const navigate = useNavigate();
    const { user, isAuthenticated, loading } = useAuth();

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            navigate('/');
        }
    }, [loading, isAuthenticated, navigate]);

    useEffect(() => {
        if (!loading && isAuthenticated) {
            if (user?.tipo === 'f' && location.pathname === '/app/painel') {
                navigate('/app/clientes', { replace: true });
            }
        }
    }, [loading, isAuthenticated, user, location.pathname, navigate]);


    if (loading || !isAuthenticated) {
        return null;
    }

    const logout = async () => {
        localStorage.clear();
        const response = await fetch('http://localhost:3000/api/auth/logout', { credentials: 'include' });

        if (response.ok) {
            navigate('/');
        }
    }

    return (
        <>
            <div className="d-flex flex-column flex-shrink-0 p-3 bg-light-subtle" style={{ width: "280px" }} id="sidebar-wide">
                <Link to="/app/painel" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto link-dark text-decoration-none">
                    <i className="bi bi-car-front-fill fs-3"> </i>
                    <span className="fs-4 ps-3">Estacionamento</span>
                </Link>
                <hr />
                <ul className="nav nav-pills flex-column mb-auto">
                    {user?.tipo !== 'f' && (
                        <li className="nav-item">
                            <Link to="/app/painel" className={
                                location.pathname === '/painel' || location.pathname === '/app/painel'
                                    ? 'nav-link active'
                                    : 'nav-link link-dark'
                            } aria-current="page">
                                <i className="bi bi-house-door fs-6 me-2"></i>
                                <span>Painel</span>
                            </Link>
                        </li>
                    )}
                    <li className="nav-item">
                        <Link to="/app/relatorios" className={
                            location.pathname === '/relatorios' || location.pathname === '/app/relatorios'
                                ? 'nav-link active'
                                : 'nav-link link-dark'
                        }>
                            <i className="bi bi-speedometer2 fs-6 me-2"></i>
                            <span>
                                Relatórios
                            </span>
                        </Link>
                    </li>
                    {/* <li className="nav-item">

                        <Link to="#" className={
                            location.pathname === '/seiLa' || location.pathname === '/app/seiLa'
                                ? 'nav-link active'
                                : 'nav-link link-dark'
                        }>
                            <i className="bi bi-table fs-6 me-2"></i>
                            <span>
                                Orders
                            </span>
                        </Link>
                    </li> */}
                    {
                        ['a', 'f'].includes(user.tipo) && (
                            <li className="nav-item">
                                <Link to="/app/clientes" className={
                                    location.pathname === '/clientes' || location.pathname === '/app/clientes' || location.pathname === "/app/adicionarClientes"
                                        ? 'nav-link active'
                                        : 'nav-link link-dark'
                                }>
                                    <i className="bi bi-people fs-6 me-2"></i>
                                    <span>
                                        Clientes
                                    </span>
                                </Link>
                            </li>
                        )
                    }

                    {user?.nome === 'luiz' && (
                        <li className="nav-item">
                            <Link to="/app/usuarios" className={
                                location.pathname === '/usuarios' || location.pathname === '/app/usuarios'
                                    ? 'nav-link active'
                                    : 'nav-link link-dark'
                            }>
                                <i className="bi bi-person-gear fs-6 me-2"></i>
                                <span>
                                    Usuários
                                </span>
                            </Link>
                        </li>
                    )}
                </ul>
                <hr />
                <div className="dropdown">
                    <a href="#" className="d-flex align-items-center link-dark text-decoration-none dropdown-toggle" id="dropdownUser2" data-bs-toggle="dropdown" aria-expanded="false">
                        <i className="bi bi-person fs-6 me-2"></i>

                        {user && (

                            <strong>
                                {user.nome.charAt(0).toUpperCase() + user.nome.slice(1)}
                            </strong>
                        )}
                    </a>
                    <ul className="dropdown-menu text-small shadow" aria-labelledby="dropdownUser2">
                        {/* <li><a className="dropdown-item" href="#">New project...</a></li>
                        <li><a className="dropdown-item" href="#">Settings</a></li>
                        <li><a className="dropdown-item" href="#">Profile</a></li>
                        <li>
                            <hr className="dropdown-divider" />
                        </li> */}
                        <li><a className="dropdown-item" onClick={logout} style={{ cursor: "pointer" }}>Sair</a></li>
                    </ul>
                </div>
            </div>
            {/* <div className="flex-column flex-shrink-0 bg-light-subtle d-none" style={{ width: "4.5rem" }} id="sidebar-responsive">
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
                    {user === 'luiz' && (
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
            </div > */}
        </>
    )
}



export default Menu