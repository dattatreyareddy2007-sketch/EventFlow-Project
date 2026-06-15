import React, { useEffect, useState } from 'react';
import './Calendar.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi } from '../lib';

const Calendar = ({logout, token}) => {
    const [events, setEvents] = useState([]);
    const [storedToken, setStoredToken] = useState(token || "");
    const [isProgress, setIsProgress] = useState(false);
    const [view, setView] = useState('month'); // month, week, day
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    useEffect(()=>{
        const storedtoken = token || localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();

        setStoredToken(storedtoken);
        setIsProgress(true);
        // Fetch all events (using taskservice)
        callApi("GET", apibaseurl + "/taskservice/getalltasks/1/1000", null, null, loadEvents, storedtoken);
    },[]);

    function loadEvents(res){
        if(res.code === 200 && res.tasks){
            setEvents(res.tasks);
        }
        setIsProgress(false);
    }

    // Calendar helper functions
    const getDaysInMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const getMonthName = (date) => {
        return date.toLocaleString('default', { month: 'long', year: 'numeric' });
    };

    const getWeekDays = () => {
        const days = [];
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            days.push(date);
        }
        return days;
    };

    const formatDate = (date) => {
        if (!date) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const normalizeDate = (value) => {
        if (!value) return '';
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return '';
        return formatDate(parsed);
    };

    const getEventsForDate = (date) => {
        const dateStr = formatDate(date);
        return events.filter(event => normalizeDate(event.deadline) === dateStr);
    };

    const getPriorityColor = (priority) => {
        return priority === 0 ? '#10b981' : '#ef4444';
    };

    const getStatusLabel = (status) => {
        if(status === 0) return 'Assigned';
        if(status === 1) return 'In Progress';
        return 'Completed';
    };

    const goToPreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    // Render Month View
    const renderMonthView = () => {
        const daysInMonth = getDaysInMonth(currentDate);
        const firstDay = getFirstDayOfMonth(currentDate);
        const days = [];

        // Empty cells
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className='calendar-day empty'></div>);
        }

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
            const dayEvents = getEventsForDate(date);
            const isToday = date.toDateString() === new Date().toDateString();
            
            days.push(
                <div 
                    key={i} 
                    className={`calendar-day ${isToday ? 'today' : ''}`}
                    onClick={() => setSelectedDate(date)}
                >
                    <div className='day-number'>{i}</div>
                    <div className='day-events'>
                        {dayEvents.slice(0, 2).map((event, idx) => (
                            <div 
                                key={idx} 
                                className='day-event-mini'
                                style={{borderLeftColor: getPriorityColor(event.priority)}}
                                title={event.title}
                            >
                                {event.title}
                            </div>
                        ))}
                        {dayEvents.length > 2 && <div className='more-events'>+{dayEvents.length - 2}</div>}
                    </div>
                </div>
            );
        }

        return days;
    };

    // Render Week View
    const renderWeekView = () => {
        const weekDays = getWeekDays();
        return weekDays.map((date, idx) => {
            const dayEvents = getEventsForDate(date);
            const isToday = date.toDateString() === new Date().toDateString();
            
            return (
                <div key={idx} className={`week-day ${isToday ? 'today' : ''}`}>
                    <div className='week-day-header'>
                        <span className='day-name'>{date.toLocaleString('default', { weekday: 'short' })}</span>
                        <span className='day-date'>{date.getDate()}</span>
                    </div>
                    <div className='week-day-events'>
                        {dayEvents.map((event, eidx) => (
                            <div 
                                key={eidx} 
                                className='week-event'
                                style={{borderLeftColor: getPriorityColor(event.priority)}}
                                title={event.title}
                            >
                                <div className='event-title'>{event.title}</div>
                                <div className='event-status'>{getStatusLabel(event.status)}</div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        });
    };

    // Render Day View
    const renderDayView = () => {
        const displayDate = selectedDate || new Date();
        const dayEvents = getEventsForDate(displayDate);

        return (
            <div className='day-view-container'>
                <div className='day-header'>
                    <h3>{displayDate.toLocaleString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3>
                </div>
                <div className='day-events-list'>
                    {dayEvents.length === 0 ? (
                        <div className='no-events'>No events scheduled for this day</div>
                    ) : (
                        dayEvents.map((event, idx) => (
                            <div 
                                key={idx} 
                                className='day-event-card'
                                style={{borderLeftColor: getPriorityColor(event.priority)}}
                            >
                                <div className='event-header'>
                                    <h4>{event.title}</h4>
                                    <span className={`priority-badge ${event.priority === 0 ? 'normal' : 'high'}`}>
                                        {event.priority === 0 ? 'Normal' : 'High'}
                                    </span>
                                </div>
                                <p className='event-desc'>{event.description}</p>
                                <div className='event-details'>
                                    <span className={`status-badge ${event.status === 0 ? 'assigned' : event.status === 1 ? 'progress' : 'completed'}`}>
                                        {getStatusLabel(event.status)}
                                    </span>
                                    <span className='organizer'>{event.organizer || 'N/A'}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className='calendar'>
            <div className='calendar-header glass-effect'>
                <div>
                    <h2>📅 Calendar</h2>
                    <p>View and manage your events</p>
                </div>
                <div className='calendar-controls'>
                    <button className='control-btn' onClick={goToPreviousMonth}>◀</button>
                    <button className='control-btn' onClick={goToToday}>Today</button>
                    <button className='control-btn' onClick={goToNextMonth}>▶</button>
                    <div className='view-selector'>
                        <button 
                            className={`view-btn ${view === 'month' ? 'active' : ''}`}
                            onClick={() => setView('month')}
                        >Month</button>
                        <button 
                            className={`view-btn ${view === 'week' ? 'active' : ''}`}
                            onClick={() => setView('week')}
                        >Week</button>
                        <button 
                            className={`view-btn ${view === 'day' ? 'active' : ''}`}
                            onClick={() => setView('day')}
                        >Day</button>
                    </div>
                </div>
            </div>

            <div className='calendar-container'>
                {/* Mini Calendar for Month View */}
                {view === 'month' && (
                    <div className='calendar-main'>
                        <div className='calendar-title'>{getMonthName(currentDate)}</div>
                        <div className='weekdays-header'>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} className='weekday'>{day}</div>
                            ))}
                        </div>
                        <div className='calendar-grid'>
                            {renderMonthView()}
                        </div>
                    </div>
                )}

                {/* Week View */}
                {view === 'week' && (
                    <div className='calendar-main week-view'>
                        <div className='week-grid'>
                            {renderWeekView()}
                        </div>
                    </div>
                )}

                {/* Day View */}
                {view === 'day' && (
                    <div className='calendar-main day-view'>
                        {renderDayView()}
                    </div>
                )}

                {/* Sidebar with Event List */}
                <aside className='calendar-sidebar'>
                    <div className='sidebar-section'>
                        <h3>Upcoming Events</h3>
                        <div className='upcoming-events'>
                            {events.slice(0, 5).map((event, idx) => (
                                <div key={idx} className='upcoming-event'>
                                    <div 
                                        className='event-indicator'
                                        style={{background: getPriorityColor(event.priority)}}
                                    ></div>
                                    <div className='event-info'>
                                        <h4>{event.title}</h4>
                                        <p>{event.deadline}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className='sidebar-section'>
                        <h3>Legend</h3>
                        <div className='legend'>
                            <div className='legend-item'>
                                <span className='legend-dot' style={{background: '#10b981'}}></span>
                                <span>Normal Priority</span>
                            </div>
                            <div className='legend-item'>
                                <span className='legend-dot' style={{background: '#ef4444'}}></span>
                                <span>High Priority</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Calendar;