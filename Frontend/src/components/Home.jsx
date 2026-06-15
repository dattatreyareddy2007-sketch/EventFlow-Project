import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import EventManager from './EventManager';
import TeamManager from './TeamManager';
import AccountSettings from './AccountSettings';
import Calendar from './Calendar';
import Analytics from './Analytics';

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState(false);
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [activeComponent, setActiveComponent] = useState(null);
    const [activeMenu, setActiveMenu] = useState(3);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [showUserMenu, setShowUserMenu] = useState(false);

    const menuItems = [
        { id: 0, label: 'Dashboard', icon: '🏠', component: 'dashboard' },
        { id: 1, label: 'Calendar', icon: '📅', component: 'calendar' },
        { id: 2, label: 'Events', icon: '📝', component: 'events' },
        { id: 3, label: 'Team', icon: '👥', component: 'team' },
        { id: 4, label: 'Analytics', icon: '📊', component: 'analytics' },
        { id: 5, label: 'Settings', icon: '⚙️', component: 'settings' },
    ];

    useEffect(()=>{
        const storedtoken = localStorage.getItem("token");
        if(!storedtoken)
            logout();
        else{
            setToken(storedtoken);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/authservice/rbac", null, null, loadRBAC, storedtoken);
        }
    }, []);

    function loadRBAC(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(res.menulist);
        // Load dashboard by default
        loadModule(3);
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    function loadModule(mid){
        setIsProgress(true);
        setActiveMenu(mid);
        
        const componentMap = {
            0: <Analytics logout={logout} token={token} />,
            1: <Calendar logout={logout} token={token} />,
            2: <EventManager logout={logout} token={token} />,
            3: <TeamManager logout={logout} token={token} />,
            4: <Analytics logout={logout} token={token} />,
            5: <AccountSettings logout={logout} token={token} />
        };
        
        setActiveComponent(componentMap[mid] || componentMap[2]);
        setIsProgress(false);
    }

    function getDashboardContent() {
        if (activeMenu !== 0) return null;
        return (
            <div className='dashboard-wrapper'>
                <Analytics logout={logout} token={token} isDashboard={true} />
            </div>
        );
    }

    return (
        <div className='home'>
            {/* Sidebar Navigation */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className='sidebar-header'>
                    <div className='logo-section'>
                        <span className='logo-emoji'>📅</span>
                        {sidebarOpen && <span className='logo-text'>EventFlow</span>}
                    </div>
                    <button className='toggle-btn' onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? '◀' : '▶'}
                    </button>
                </div>

                <nav className='sidebar-nav'>
                    <ul>
                        {menuItems.map((item) => (
                            <li key={item.id}>
                                <button
                                    className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
                                    onClick={() => loadModule(item.id)}
                                    title={!sidebarOpen ? item.label : ''}
                                >
                                    <span className='nav-icon'>{item.icon}</span>
                                    {sidebarOpen && <span className='nav-label'>{item.label}</span>}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className='sidebar-footer'>
                    <button className='logout-btn' onClick={() => logout()} title='Logout'>
                        <span className='logout-icon'>🚪</span>
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className='main-content'>
                {/* Top Navigation */}
                <header className='top-nav glass-effect'>
                    <div className='nav-left'>
                        <div className='search-bar'>
                            <input
                                type='text'
                                placeholder='Search events...'
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <span className='search-icon'>🔍</span>
                        </div>
                    </div>

                    <div className='nav-right'>
                        <div className='user-profile' onClick={() => setShowUserMenu(!showUserMenu)}>
                            <div className='user-avatar'>👤</div>
                            <span className='user-name'>{fullname}</span>
                            {showUserMenu && (
                                <div className='user-menu'>
                                    <a onClick={() => { loadModule(5); setShowUserMenu(false); }}>Profile</a>
                                    <a onClick={() => setShowUserMenu(false)}>Settings</a>
                                    <hr />
                                    <a onClick={() => logout()}>Logout</a>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className='content-wrapper'>
                    {getDashboardContent() || activeComponent}
                </div>
            </main>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
