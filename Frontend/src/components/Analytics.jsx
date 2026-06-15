import React, { useEffect, useState } from 'react';
import './Analytics.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi } from '../lib';

const Analytics = ({logout, token, isDashboard}) => {
    const [stats, setStats] = useState({
        totalEvents: 0,
        completedEvents: 0,
        upcomingEvents: 0,
        highPriorityEvents: 0,
        teamMembers: 0,
        completionRate: 0
    });
    const [storedToken, setStoredToken] = useState(token || "");
    const [isProgress, setIsProgress] = useState(false);
    const [events, setEvents] = useState([]);
    const [users, setUsers] = useState([]);

    useEffect(()=>{
        const storedtoken = token || localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();

        setStoredToken(storedtoken);
        setIsProgress(true);

        // Fetch all events
        callApi("GET", apibaseurl + "/taskservice/getalltasks/1/1000", null, null, (res) => {
            if(res.code === 200 && res.tasks){
                setEvents(res.tasks);
            }
            setIsProgress(false);
        }, storedtoken);

        // Fetch all users
        callApi("GET", apibaseurl + "/authservice/getallusers/1/1000", null, null, (res) => {
            if(res.code === 200 && res.users){
                setUsers(res.users);
            }
            setIsProgress(false);
        }, storedtoken);
    },[]);

    useEffect(() => {
        calculateStats(events, users);
    }, [events, users]);

    function calculateStats(eventList, userList) {
        const total = eventList.length;
        const completed = eventList.filter(e => e.status === 2).length;
        const upcoming = eventList.filter(e => {
            const eventDate = new Date(e.deadline);
            return eventDate > new Date();
        }).length;
        const highPriority = eventList.filter(e => e.priority === 1).length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        setStats({
            totalEvents: total,
            completedEvents: completed,
            upcomingEvents: upcoming,
            highPriorityEvents: highPriority,
            teamMembers: userList.length || 0,
            completionRate: completionRate
        });
    }

    const MetricCard = ({ icon, title, value, subtitle, color, trend }) => (
        <div className={`metric-card ${color}`}>
            <div className='metric-header'>
                <span className='metric-icon'>{icon}</span>
                <h3>{title}</h3>
            </div>
            <div className='metric-value'>{value}</div>
            {subtitle && <p className='metric-subtitle'>{subtitle}</p>}
            {trend && (
                <div className={`metric-trend ${trend > 0 ? 'positive' : 'negative'}`}>
                    {trend > 0 ? '📈' : '📉'} {Math.abs(trend)}%
                </div>
            )}
        </div>
    );

    const RecentActivity = () => (
        <div className='activity-section glass-effect'>
            <h3>Recent Activity</h3>
            <div className='activity-list'>
                {events.slice(0, 5).map((event, idx) => (
                    <div key={idx} className='activity-item'>
                        <div className='activity-icon'>
                            {event.status === 2 ? '✅' : event.status === 1 ? '⏳' : '📅'}
                        </div>
                        <div className='activity-content'>
                            <h4>{event.title}</h4>
                            <p>{event.deadline}</p>
                        </div>
                        <span className='activity-status'>
                            {event.status === 2 ? 'Done' : event.status === 1 ? 'In Progress' : 'Scheduled'}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );

    const EventBreakdown = () => {
        const statuses = [
            { label: 'Completed', count: stats.completedEvents, color: '#10b981' },
            { label: 'In Progress', count: events.filter(e => e.status === 1).length, color: '#f59e0b' },
            { label: 'Assigned', count: events.filter(e => e.status === 0).length, color: '#3b82f6' }
        ];

        return (
            <div className='breakdown-section glass-effect'>
                <h3>Event Status Breakdown</h3>
                <div className='breakdown-chart'>
                    {statuses.map((status, idx) => (
                        <div key={idx} className='breakdown-item'>
                            <div className='breakdown-info'>
                                <span className='breakdown-label'>{status.label}</span>
                                <span className='breakdown-count'>{status.count}</span>
                            </div>
                            <div className='breakdown-bar'>
                                <div 
                                    className='breakdown-progress'
                                    style={{
                                        width: `${stats.totalEvents > 0 ? (status.count / stats.totalEvents) * 100 : 0}%`,
                                        backgroundColor: status.color
                                    }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const PriorityBreakdown = () => {
        const normal = events.filter(e => e.priority === 0).length;
        const high = events.filter(e => e.priority === 1).length;

        return (
            <div className='priority-section glass-effect'>
                <h3>Event Priority Distribution</h3>
                <div className='priority-chart'>
                    <div className='priority-item'>
                        <div className='priority-dot' style={{backgroundColor: '#10b981'}}></div>
                        <span>Normal: {normal}</span>
                    </div>
                    <div className='priority-item'>
                        <div className='priority-dot' style={{backgroundColor: '#ef4444'}}></div>
                        <span>High: {high}</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={`analytics ${isDashboard ? 'dashboard-view' : ''}`}>
            <div className='analytics-header glass-effect'>
                <h2>📊 Analytics Dashboard</h2>
                <p>Track your event management metrics and performance</p>
            </div>

            {/* Metrics Grid */}
            <div className='metrics-grid'>
                <MetricCard 
                    icon='📅'
                    title='Total Events'
                    value={stats.totalEvents}
                    subtitle='All scheduled events'
                    color='indigo'
                    trend={5}
                />
                <MetricCard 
                    icon='✅'
                    title='Completed'
                    value={stats.completedEvents}
                    subtitle='Successfully finished'
                    color='green'
                    trend={12}
                />
                <MetricCard 
                    icon='⏳'
                    title='Upcoming'
                    value={stats.upcomingEvents}
                    subtitle='Events to come'
                    color='blue'
                    trend={-3}
                />
                <MetricCard 
                    icon='🔴'
                    title='High Priority'
                    value={stats.highPriorityEvents}
                    subtitle='Urgent events'
                    color='red'
                    trend={8}
                />
                <MetricCard 
                    icon='👥'
                    title='Team Members'
                    value={stats.teamMembers}
                    subtitle='Active members'
                    color='purple'
                />
                <MetricCard 
                    icon='📈'
                    title='Completion Rate'
                    value={`${stats.completionRate}%`}
                    subtitle='Events completed'
                    color='orange'
                    trend={15}
                />
            </div>

            {/* Analytics Sections */}
            <div className='analytics-sections'>
                <RecentActivity />
                <EventBreakdown />
            </div>

            <div className='analytics-footer'>
                <PriorityBreakdown />
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Analytics;