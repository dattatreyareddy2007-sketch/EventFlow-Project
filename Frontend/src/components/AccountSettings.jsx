import React, { useEffect, useState } from 'react';
import './AccountSettings.css';
import { apibaseurl, callApi } from '../lib';

const AccountSettings = ({logout, token}) => {
    const [data, setData] = useState(null);
    const [storedToken, setStoredToken] = useState(token || "");
    const [activeTab, setActiveTab] = useState('personal');

    useEffect(()=>{
        const storedtoken = token || localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();
        
        setStoredToken(storedtoken);
        callApi("GET", apibaseurl + "/authservice/profile", null, null, loadData, storedtoken);
        
    },[]);

    function loadData(res){
        setData(res);
    }
    
    if(!data) return <div className='account-settings loading'>Loading...</div>;

    const user = data.user[0];
    const role = data.user[1];

    return (
        <div className='account-settings'>
            <div className='settings-header glass-effect'>
                <h2>⚙️ Account Settings</h2>
                <p>Manage your account and preferences</p>
            </div>

            <div className='settings-container'>
                {/* Tabs Navigation */}
                <nav className='settings-tabs'>
                    <button 
                        className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
                        onClick={() => setActiveTab('personal')}
                    >
                        👤 Personal
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
                        onClick={() => setActiveTab('security')}
                    >
                        🔒 Security
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
                        onClick={() => setActiveTab('notifications')}
                    >
                        🔔 Notifications
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'role' ? 'active' : ''}`}
                        onClick={() => setActiveTab('role')}
                    >
                        💼 Role Info
                    </button>
                </nav>

                {/* Tab Content */}
                <div className='settings-content'>
                    {/* Personal Information Tab */}
                    {activeTab === 'personal' && (
                        <div className='tab-pane personal-pane'>
                            <div className='profile-header'>
                                <div className='profile-avatar'>👤</div>
                                <div className='profile-info'>
                                    <h3>{user?.fullname}</h3>
                                    <p>{role?.rolename}</p>
                                </div>
                            </div>

                            <div className='settings-grid'>
                                <div className='setting-item'>
                                    <label>Full Name</label>
                                    <p className='setting-value'>{user?.fullname}</p>
                                </div>
                                <div className='setting-item'>
                                    <label>Phone Number</label>
                                    <p className='setting-value'>{user?.phone}</p>
                                </div>
                                <div className='setting-item'>
                                    <label>Email Address</label>
                                    <p className='setting-value'>{user?.email}</p>
                                </div>
                                <div className='setting-item'>
                                    <label>Member Since</label>
                                    <p className='setting-value'>January 2024</p>
                                </div>
                            </div>

                            <div className='action-buttons'>
                                <button className='btn secondary' disabled>✏️ Edit Profile</button>
                                <button className='btn secondary' disabled>📷 Change Avatar</button>
                            </div>
                        </div>
                    )}

                    {/* Security Tab */}
                    {activeTab === 'security' && (
                        <div className='tab-pane security-pane'>
                            <div className='security-item'>
                                <div className='security-info'>
                                    <h4>Password</h4>
                                    <p>Change your password regularly to keep your account secure</p>
                                </div>
                                <button className='btn secondary' disabled>Change Password</button>
                            </div>

                            <div className='security-item'>
                                <div className='security-info'>
                                    <h4>Two-Factor Authentication</h4>
                                    <p>Add an extra layer of security to your account</p>
                                </div>
                                <button className='btn secondary' disabled>Enable 2FA</button>
                            </div>

                            <div className='security-item'>
                                <div className='security-info'>
                                    <h4>Active Sessions</h4>
                                    <p>Manage your active login sessions</p>
                                </div>
                                <button className='btn secondary' disabled>View Sessions</button>
                            </div>

                            <div className='security-item'>
                                <div className='security-info'>
                                    <h4>Login History</h4>
                                    <p>View your recent login activity</p>
                                </div>
                                <button className='btn secondary' disabled>View History</button>
                            </div>
                        </div>
                    )}

                    {/* Notifications Tab */}
                    {activeTab === 'notifications' && (
                        <div className='tab-pane notifications-pane'>
                            <div className='notification-item'>
                                <div className='notification-info'>
                                    <h4>Event Reminders</h4>
                                    <p>Get notifications before your scheduled events</p>
                                </div>
                                <input type='checkbox' defaultChecked className='toggle-switch' />
                            </div>

                            <div className='notification-item'>
                                <div className='notification-info'>
                                    <h4>Team Updates</h4>
                                    <p>Receive updates about team member activities</p>
                                </div>
                                <input type='checkbox' defaultChecked className='toggle-switch' />
                            </div>

                            <div className='notification-item'>
                                <div className='notification-info'>
                                    <h4>Email Notifications</h4>
                                    <p>Receive important updates via email</p>
                                </div>
                                <input type='checkbox' defaultChecked className='toggle-switch' />
                            </div>

                            <div className='notification-item'>
                                <div className='notification-info'>
                                    <h4>Weekly Digest</h4>
                                    <p>Get a weekly summary of your events and tasks</p>
                                </div>
                                <input type='checkbox' className='toggle-switch' />
                            </div>

                            <div className='action-buttons'>
                                <button className='btn primary' disabled>Save Preferences</button>
                            </div>
                        </div>
                    )}

                    {/* Role Information Tab */}
                    {activeTab === 'role' && (
                        <div className='tab-pane role-pane'>
                            <div className='role-card'>
                                <div className='role-header'>
                                    <span className='role-emoji'>💼</span>
                                    <div>
                                        <h4>Your Role</h4>
                                        <p className='role-name'>{role?.rolename}</p>
                                    </div>
                                </div>
                                
                                <div className='role-permissions'>
                                    <h5>Permissions</h5>
                                    <ul>
                                        <li>✓ Create and manage events</li>
                                        <li>✓ View team members</li>
                                        <li>✓ Manage your profile</li>
                                        <li>✓ View analytics</li>
                                        <li>✓ Send invitations</li>
                                    </ul>
                                </div>

                                <div className='role-description'>
                                    <h5>Description</h5>
                                    <p>This role gives you access to manage events, view team information, and track analytics for your organization.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AccountSettings;