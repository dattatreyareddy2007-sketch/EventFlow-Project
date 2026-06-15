import React, { useEffect, useRef, useState } from 'react';
import './EventManager.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi, imgurl } from '../lib';

const EventManager = ({logout, token}) => {
    const contentDiv = useRef();
    const eventTitle = useRef();
    const vs = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [data, setData] = useState(null);
    const [storedToken, setStoredToken] = useState(token || "");
    const [activePage, setActivePage] = useState(0);
    const [showPopup, setShowPopup] = useState(false);
    const [eventData, setEventData] = useState(null);
    const [errorData, setErrorData] = useState(null);
    const [currentRoleName, setCurrentRoleName] = useState("");
    const [currentUserId, setCurrentUserId] = useState("");

    const [showDropdown, setShowDropdown] = useState(false);
    const [options, setOptions] = useState([]);
    const [searchvalue, setSearchValue] = useState("");
    const [highlightIndex, setHighlightIndex] = useState(-1);

    const [vectorSearch, setVectorSearch] = useState("");

    useEffect(()=>{
        const storedtoken = token || localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();

        const ps = Math.floor((contentDiv.current?.offsetHeight - 40) / 40) || 10;
        setStoredToken(storedtoken);
        setIsProgress(true);
        callApi("GET", apibaseurl + "/taskservice/getalltasks/1/" + ps, null, null, loadData, storedtoken);
        // fetch profile to determine role-based UI
        callApi("GET", apibaseurl + "/authservice/profile", null, null, loadProfile, storedtoken);
    },[]);

    function loadProfile(res){
        if(!res || res.code !== 200) return;
        const user = res.user && res.user[0] ? res.user[0] : null;
        const role = res.user && res.user[1] ? res.user[1] : null;
        setCurrentUserId(user?.id || user?._id || "");
        setCurrentRoleName(role?.rolename || "");
    }

    function loadEvents(page){
        const ps = Math.floor((contentDiv.current?.offsetHeight - 40) / 40) || 10;
        setIsProgress(true);
        setActivePage(page - 1);
        callApi("GET", apibaseurl + "/taskservice/getalltasks/" + page + "/" + ps, null, null, loadData, storedToken);
    }

    function loadData(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setData(res);
        setIsProgress(false);
    }

    function addEvent(){
        setIsProgress(true);
        setErrorData(null);
        setEventData({
            id: "",
            title: "",
            description: "",
            createdby: 0,
            assignedto: "",
            priority: 0,
            deadline: "",
            status: 0,
        });
        setSearchValue("");
        setOptions([]);
        setShowPopup(true);
        setTimeout(() => {eventTitle.current?.focus();}, 0);
        setIsProgress(false);
    }

    function handleInput(e){
        const {name, value} = e.target;
        setEventData({...eventData, [name] : value});
    }

    function searchUser(e){
        const {value} = e.target;
        setSearchValue(value);
        if(value.length === 0){
            setOptions([]);
            setEventData({...eventData, ['assignedto']: ""});
            setShowDropdown(false);
            return;
        }
        if(value.length % 2 === 0)
            callApi("GET", apibaseurl + "/authservice/searchuser/" + value, null, null, searchUserResponse, storedToken);                   
    }

    function searchUserResponse(res){
        setHighlightIndex(-1);
        setOptions(res.users);
        setShowDropdown(res.users.length > 0);
    }

    function selectUser(user){
        setSearchValue(user.fullname + " (" + user.email + ")");
        setEventData({...eventData, ['assignedto']:user.id});
        setShowDropdown(false);
    }

    function completeSearchUser(e){
        setShowDropdown(false);
        if(options.length === 0)
            return;

        const index = highlightIndex >= 0 ? highlightIndex : 0;
        const user = options[index];

        setSearchValue(user.fullname + " (" + user.email + ")");
        setEventData({...eventData, ['assignedto']:user.id});
    }

    function handleKeyDown(e) {
        if (!showDropdown || options.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightIndex(highlightIndex => highlightIndex < options.length - 1 ? highlightIndex + 1 : 0);
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightIndex(highlightIndex => highlightIndex > 0 ? highlightIndex - 1 : options.length - 1);
        }

        if (e.key === "Enter") {
            e.preventDefault();
            if (highlightIndex >= 0) 
                selectUser(options[highlightIndex]);
        }
    }

    function validateData(){
        let errors = {};
        if(eventData?.title === "") errors.title = true;
        if(eventData?.description === "") errors.description = true;
        if(!eventData?.assignedto || eventData?.assignedto === "") errors.assignedto = true;
        if(eventData?.priority === "") errors.priority = true;
        if(eventData?.deadline === "") errors.deadline = true;
        if(eventData?.status === "") errors.status = true;
        setErrorData(errors);
        if(errors.assignedto) alert("Please select a valid organizer from the dropdown");
        return Object.keys(errors).length > 0;
    }

    function saveEvent(){
        if(validateData())
            return;

        setIsProgress(true);
        if(eventData?.id === "")
            callApi("POST", apibaseurl + "/taskservice/createtask", eventData, null, saveEventHandler, storedToken);
        else
            callApi("PUT", apibaseurl + "/taskservice/updatetask/" + eventData?._id, eventData, null, saveEventHandler, storedToken);
    }

    function saveEventHandler(res){
        if(!res || res.code === undefined){
            alert("Server error: No response received");
        } else {
            alert(res.message || "Operation completed");
        }
        setIsProgress(false);
        if(!res || res.code !== 200)      
            return;

        setShowPopup(false);
        setEventData(null);
        loadEvents(activePage + 1);
    }

    function vSearch(){
        if(vectorSearch.length === 0)
            loadEvents(1);
        else{
            setIsProgress(true);
            callApi("GET", apibaseurl + "/taskservice/vectorsearch/" + vectorSearch, null, null, loadData, storedToken);
        }
    }

    function editEvent(id){
        setIsProgress(true);
        setErrorData(null);
        callApi("GET", apibaseurl + "/taskservice/gettask/" + id, null, null, editEventHandler, storedToken);
    }

    function editEventHandler(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setEventData(res.task);
        const assignedto = res.task?.assignedto;
        callApi("GET", apibaseurl + "/authservice/getuser/" + assignedto, null, null, loadSearchUser, storedToken);
        
    }

    function loadSearchUser(res){
        setSearchValue(res.user?.fullname + " (" + res.user?.email + ")");
        setOptions([]);
        setShowPopup(true);
        setTimeout(() => {eventTitle.current?.focus();}, 0);
        setIsProgress(false);
    }

    function deleteEvent(id){
        const resp = confirm("Click OK to delete this event");
        if(!resp)
            return;

        setIsProgress(true);
        callApi("DELETE", apibaseurl + "/taskservice/deletetask/" + id, null, null, deleteEventHandler, storedToken);
    }

    function deleteEventHandler(res){
        alert(res.message);
        setShowPopup(false);
        loadEvents(activePage + 1);
    }

    const getPriorityColor = (priority) => {
        return priority == 0 ? 'priority-normal' : 'priority-high';
    };

    const getStatusColor = (status) => {
        if(status == 0) return 'status-assigned';
        if(status == 1) return 'status-progress';
        return 'status-completed';
    };

    const getStatusLabel = (status) => {
        if(status == 0) return 'Assigned';
        if(status == 1) return 'In Progress';
        return 'Completed';
    };

    // Role checks
    const isAdmin = currentRoleName === 'Admin';
    const isManager = currentRoleName === 'Manager';
    const isUser = currentRoleName === 'User';

    // Determine visible tasks for current user
    const visibleTasks = (data?.tasks || []).filter((ev) => {
        if(!isUser) return true;
        // If user role, only allow events created by Admin or Manager.
        const creatorRole = ev.createdbyrole || ev.creatorRole || ev.creator?.rolename || ev.creatorRoleName || ev.createdByRole;
        if(creatorRole) return (creatorRole === 'Admin' || creatorRole === 'Manager');
        // If creator role is not provided by the API, fallback to showing all (safe default)
        return true;
    });

    return (
        <div className='event-manager'>
            <div className='em-header glass-effect'>
                <div className='em-title'>
                    <h2>📝 Event Manager</h2>
                    <p>Manage all your scheduled events and tasks</p>
                </div>
                <div className='em-search'>
                    <label>Smart Event Search</label>
                    <div className='search-group'>
                        <input 
                            type='text' 
                            ref={vs} 
                            autoComplete='off' 
                            name='vectorSearch' 
                            value={vectorSearch} 
                            onChange={(e)=>setVectorSearch(e.target.value)}
                            placeholder='Search events by keywords...'
                        />
                        <button onClick={()=>vSearch()}>Search</button>
                    </div>
                </div>
            </div>

            <div className='em-content' ref={contentDiv}>
                <table className='events-table'>
                    <thead>
                        <tr>
                            <th style={{'width':'50px'}}>ID</th>
                            <th style={{'width':'200px'}}>Event Name</th>
                            <th style={{'width':'250px'}}>Description</th>
                            <th style={{'width':'120px'}}>Organizer</th>
                            <th style={{'width':'100px'}}>Date</th>
                            <th style={{'width':'80px'}}>Priority</th>
                            <th style={{'width':'100px'}}>Status</th>
                            <th style={{'width':'80px'}}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleTasks.map((event, index)=>(
                            <tr key={event._id}>
                                <td style={{'text-align':'center'}}>{data.page ? ((data.page - 1) * data.size) + (index + 1) : (index + 1)}</td>
                                <td className='event-title'>{event.title}</td>
                                <td className='event-desc'>{event.description}</td>
                                <td style={{'text-align':'center'}}>{event.organizer || 'N/A'}</td>
                                <td style={{'text-align':'center'}}>{event.deadline}</td>
                                <td style={{'text-align':'center'}}>
                                    <span className={`priority-badge ${getPriorityColor(event.priority)}`}>
                                        {event.priority == 0 ? 'Normal' : 'High'}
                                    </span>
                                </td>
                                <td style={{'text-align':'center'}}>
                                    <span className={`status-badge ${getStatusColor(event.status)}`}>
                                        {getStatusLabel(event.status)}
                                    </span>
                                </td>
                                <td>
                                    {
                                        (() => {
                                            const canEdit = isAdmin || isManager;
                                            const canDelete = isAdmin || isManager;
                                            return (
                                                <>
                                                    <button
                                                        className={`action-btn edit-btn ${canEdit ? '' : 'disabled'}`}
                                                        onClick={canEdit ? ()=>editEvent(event._id) : undefined}
                                                        title='Edit'
                                                        disabled={!canEdit}
                                                    >
                                                        ✏️
                                                    </button>

                                                    <button
                                                        className={`action-btn delete-btn ${canDelete ? '' : 'disabled'}`}
                                                        onClick={canDelete ? ()=>deleteEvent(event._id) : undefined}
                                                        title='Delete'
                                                        disabled={!canDelete}
                                                    >
                                                        🗑️
                                                    </button>
                                                </>
                                            );
                                        })()
                                    }
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className='em-footer'>
                { (isAdmin || isManager) ? (
                    <button className='add-btn primary' onClick={()=>addEvent()}>➕ Add New Event</button>
                ) : (
                    <button className='add-btn primary disabled' disabled title='Not allowed'>➕ Add New Event</button>
                )}
                <div className='pagination'>{
                    Array.from({ length: data?.totalpages || 0}, (_, index) => (
                        <button 
                            key={index} 
                            className={`page-btn ${index == activePage? 'active': ''}`} 
                            onClick={()=>loadEvents(index + 1)}
                        >
                            {index + 1}
                        </button>
                    ))
                }</div>
            </div>

            {showPopup && 
                <div className='modal-overlay' onClick={() => setShowPopup(false)}>
                    <div className='modal-content' onClick={(e) => e.stopPropagation()}>
                        <div className='modal-header'>
                            <h3>{eventData?.id == "" ? "Create New Event" : "Update Event"}</h3>
                            <button className='close-btn' onClick={()=>setShowPopup(false)}>&times;</button>
                        </div>

                        <div className='modal-body'>
                            <div className='form-group'>
                                <label>Event Title*</label>
                                <input 
                                    type='text' 
                                    ref={eventTitle} 
                                    className={errorData?.title ? 'error' : ''} 
                                    autoComplete='off' 
                                    name='title' 
                                    value={eventData?.title} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter event title'
                                />
                            </div>

                            <div className='form-group'>
                                <label>Description*</label>
                                <textarea 
                                    rows="3" 
                                    className={errorData?.description ? 'error' : ''} 
                                    name='description' 
                                    value={eventData?.description} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter event description'
                                ></textarea>
                            </div>

                            <div className='form-group'>
                                <label>Event Organizer*</label>
                                <div className="dropdown">
                                    <input 
                                        type="text" 
                                        autoComplete="off" 
                                        className={errorData?.assignedto ? 'error' : ''} 
                                        name='assignedto' 
                                        value={searchvalue} 
                                        onChange={(e)=>searchUser(e)}  
                                        onBlur={(e)=>completeSearchUser(e)} 
                                        onKeyDown={(e)=>handleKeyDown(e)}
                                        placeholder='Search organizer name or email'
                                    />
                                    {showDropdown && 
                                        <ul>
                                            {options.map((item, index) => (
                                                <li key={item.id} className={highlightIndex === index ? "active" : ""} onMouseDown={() => selectUser(item)}>{item.fullname} ({item.email})</li>
                                            ))}
                                        </ul>
                                    }
                                </div>
                            </div>

                            <div className='form-row'>
                                <div className='form-group'>
                                    <label>Priority*</label>
                                    <select 
                                        className={errorData?.priority ? 'error' : ''} 
                                        name='priority' 
                                        value={eventData?.priority} 
                                        onChange={(e)=>handleInput(e)}
                                    >
                                        <option value={0}>Normal</option>
                                        <option value={1}>High</option>
                                    </select>
                                </div>

                                <div className='form-group'>
                                    <label>Event Date*</label>
                                    <input 
                                        type='date' 
                                        className={errorData?.deadline ? 'error' : ''} 
                                        autoComplete='off' 
                                        name='deadline' 
                                        value={eventData?.deadline} 
                                        onChange={(e)=>handleInput(e)}
                                    />
                                </div>
                            </div>

                            <div className='form-group'>
                                <label>Event Status*</label>
                                <select 
                                    className={errorData?.status ? 'error' : ''} 
                                    name='status' 
                                    value={eventData?.status} 
                                    onChange={(e)=>handleInput(e)}
                                >
                                    <option value={0}>Assigned</option>
                                    <option value={1}>In Progress</option>
                                    <option value={2}>Completed</option>
                                </select>
                            </div>
                        </div>

                        <div className='modal-footer'>
                            <button className='btn secondary' onClick={()=>setShowPopup(false)}>Cancel</button>
                            <button className='btn primary' onClick={()=>saveEvent()}>
                                {eventData?.id == "" ? "Create Event" : "Update Event"}
                            </button>
                        </div>
                    </div>
                </div>
            }

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default EventManager;