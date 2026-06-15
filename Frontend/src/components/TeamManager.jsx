import React, { useEffect, useRef, useState } from 'react';
import './TeamManager.css';
import ProgressBar from './ProgressBar';
import { apibaseurl, callApi, imgurl } from '../lib';

const TeamManager = ({logout, token}) => {
    const [data, setData] = useState(null);
    const [storedToken, setStoredToken] = useState(token || "");
    const [isProgress, setIsProgress] = useState(false);
    const [activePage, setActivePage] = useState(0);
    const [showPopup, setShowPopup] = useState(false);
    const contentDiv = useRef();
    const fname = useRef();
    const [memberData, setMemberData] = useState(null);
    const [rolesData, setRolesData] = useState(null);
    const [errorData, setErrorData] = useState(null);
    const [currentRoleName, setCurrentRoleName] = useState("");
    const [currentUserId, setCurrentUserId] = useState("");

    useEffect(()=>{
        const storedtoken = token || localStorage.getItem("token");
        if(storedtoken == undefined || storedtoken == "")
            return logout();
            
        const ps = Math.floor((contentDiv.current?.offsetHeight - 40) / 40) || 10;
        setStoredToken(storedtoken);
        setIsProgress(true);
        callApi("GET", apibaseurl + "/authservice/getallusers/1/" + ps, null, null, loadData, storedtoken);
        // load profile to get current user's role
        callApi("GET", apibaseurl + "/authservice/profile", null, null, loadProfile, storedtoken);
    },[]);

    function loadProfile(res){
        if(!res || res.code !== 200) return;
        const user = res.user && res.user[0] ? res.user[0] : null;
        const role = res.user && res.user[1] ? res.user[1] : null;
        setCurrentUserId(user?.id || user?._id || "");
        setCurrentRoleName(role?.rolename || "");
    }

    function loadTeamMembers(page){
        const ps = Math.floor((contentDiv.current?.offsetHeight - 40) / 40) || 10;
        setIsProgress(true);
        setActivePage(page - 1);
        callApi("GET", apibaseurl + "/authservice/getallusers/" + page + "/" + ps, null, null, loadData, storedToken);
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

    function handleInput(e){
        const {name, value} = e.target;
        setMemberData({...memberData, [name] : value});
    }

    function addMember(){
        setIsProgress(true);
        setRolesData(null);
        setErrorData(null);
        setMemberData({
            id: "",
            fullname: "",
            phone: "",
            email: "",
            password: "",
            role: 1,
            status: 1
        });
        setRolesData(data.roles);
        setShowPopup(true);
        setTimeout(() => {fname.current?.focus();}, 0);
        setIsProgress(false);
    }

    function editMember(id){
        setIsProgress(true);
        setRolesData(null);
        setErrorData(null);
        callApi("GET", apibaseurl + "/authservice/getuser/" + id, null, null, editMemberHandler, storedToken);
    }

    function editMemberHandler(res){
        if(res.code !== 200){
            alert(res.message);
            setIsProgress(false);
            return;
        }
        setMemberData(res.user);
        setRolesData(data.roles);
        setShowPopup(true);
        setTimeout(() => {fname.current?.focus();}, 0);
        setIsProgress(false);
    }

    function deleteMember(id){
        const resp = confirm("Click OK to remove this team member");
        if(!resp)
            return;

        setIsProgress(true);
        callApi("DELETE", apibaseurl + "/authservice/deleteuser/" + id, null, null, deleteMemberHandler, storedToken);
    }

    function deleteMemberHandler(res){
        alert(res.message);
        setIsProgress(false);
        loadTeamMembers(activePage + 1);
    }

    function validateData(){
        let errors = {};
        if(memberData.fullname === "") errors.fullname = true;
        if(memberData.phone === "") errors.phone = true;
        if(memberData.role === "") errors.role = true;
        if(memberData.email === "") errors.email = true;
        if(memberData.password === "") errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function saveMember(){
        if(validateData())
            return;

        setIsProgress(true);
        if(memberData?.id === "")
            callApi("POST", apibaseurl + "/authservice/saveuser", memberData, null, saveMemberHandler, storedToken);
        else
            callApi("PUT", apibaseurl + "/authservice/updateuser/" + memberData?.id, memberData, null, saveMemberHandler, storedToken);
        setIsProgress(false);
    }

    function saveMemberHandler(res){
        alert(res.message);
        setIsProgress(false);
        if(res.code !== 200)      
            return;

        setShowPopup(false);
        setMemberData(null);
        loadTeamMembers(activePage + 1);
    }

    const getAvailabilityColor = (status) => {
        return status === 1 ? 'availability-available' : 'availability-unavailable';
    };

    const getAvailabilityLabel = (status) => {
        return status === 1 ? 'Available' : 'Unavailable';
    };

    return (
        <div className='team-manager'>
            <div className='tm-header glass-effect'>
                <div className='tm-title'>
                    <h2>👥 Team Manager</h2>
                    <p>Manage team members and their roles</p>
                </div>
            </div>

            <div className='tm-content' ref={contentDiv}>
                <table className='team-table'>
                    <thead>
                        <tr>
                            <th style={{'width':'50px'}}>ID</th>
                            <th style={{'width':'200px'}}>Full Name</th>
                            <th style={{'width':'130px'}}>Phone</th>
                            <th style={{'width':'200px'}}>Email</th>
                            <th style={{'width':'100px'}}>Department</th>
                            <th style={{'width':'100px'}}>Availability</th>
                            <th style={{'width':'80px'}}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data?.users.map((member, index)=>(
                            <tr key={member.id}>
                                <td style={{'text-align':'center'}}>{((data.page - 1) * data.size) + (index + 1)}</td>
                                <td className='member-name'>{member.fullname}</td>
                                <td style={{'text-align':'center'}}>{member.phone}</td>
                                <td className='member-email'>{member.email}</td>
                                <td style={{'text-align':'center'}}>
                                    <span className='department-badge'>
                                        {member.rolename || 'User'}
                                    </span>
                                </td>
                                <td style={{'text-align':'center'}}>
                                    <span className={`availability-badge ${getAvailabilityColor(member.status)}`}>
                                        {getAvailabilityLabel(member.status)}
                                    </span>
                                </td>
                                <td>
                                    {
                                        (() => {
                                            const isAdmin = currentRoleName === 'Admin';
                                            const isManager = currentRoleName === 'Manager';
                                            const isUser = currentRoleName === 'User';
                                            const memberIsAdmin = (member.rolename || '').toLowerCase() === 'admin';

                                            const canEdit = isAdmin || (isManager && !memberIsAdmin);
                                            const canDelete = isAdmin || (isManager && !memberIsAdmin);

                                            return (
                                                <>
                                                    <button
                                                        className={`action-btn edit-btn ${canEdit ? '' : 'disabled'}`}
                                                        onClick={canEdit ? ()=>editMember(member.id) : undefined}
                                                        title='Edit'
                                                        disabled={!canEdit}
                                                    >
                                                        ✏️
                                                    </button>

                                                    <button
                                                        className={`action-btn delete-btn ${canDelete ? '' : 'disabled'}`}
                                                        onClick={canDelete ? ()=>deleteMember(member.id) : undefined}
                                                        title='Remove'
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

            <div className='tm-footer'>
                <button className='add-btn primary' onClick={()=>addMember()}>➕ Add Team Member</button>
                <div className='pagination'>{
                    Array.from({ length: data?.totalpages || 0}, (_, index) => (
                        <button 
                            key={index} 
                            className={`page-btn ${index == activePage? 'active': ''}`} 
                            onClick={()=>loadTeamMembers(index + 1)}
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
                            <h3>{memberData?.id == "" ? "Add Team Member" : "Update Team Member"}</h3>
                            <button className='close-btn' onClick={()=>setShowPopup(false)}>&times;</button>
                        </div>

                        <div className='modal-body'>
                            <div className='form-group'>
                                <label>Full Name*</label>
                                <input 
                                    type='text' 
                                    ref={fname} 
                                    className={errorData?.fullname ? 'error' : ''} 
                                    autoComplete='off' 
                                    name='fullname' 
                                    value={memberData?.fullname} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter full name'
                                />
                            </div>

                            <div className='form-group'>
                                <label>Phone Number*</label>
                                <input 
                                    type='text' 
                                    className={errorData?.phone ? 'error' : ''} 
                                    autoComplete='off' 
                                    name='phone' 
                                    value={memberData?.phone} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter phone number'
                                />
                            </div>

                            <div className='form-row'>
                                <div className='form-group'>
                                    <label>Department (Role)*</label>
                                    <select 
                                        className={errorData?.role ? 'error' : ''} 
                                        disabled={memberData?.id === ""} 
                                        name='role' 
                                        value={memberData?.role} 
                                        onChange={(e)=>handleInput(e)}
                                    >
                                        {rolesData?.map((r)=>(
                                            <option key={r.role} value={r.role}>{r.rolename}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className='form-group'>
                                    <label>Availability*</label>
                                    <select 
                                        name='status' 
                                        value={memberData?.status} 
                                        onChange={(e)=>handleInput(e)}
                                    >
                                        <option value={1}>Available</option>
                                        <option value={0}>Unavailable</option>
                                    </select>
                                </div>
                            </div>

                            <div className='form-group'>
                                <label>Email Address*</label>
                                <input 
                                    type='text' 
                                    className={errorData?.email ? 'error' : ''} 
                                    autoComplete='off' 
                                    name='email' 
                                    value={memberData?.email} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter email address'
                                />
                            </div>

                            <div className='form-group'>
                                <label>Password*</label>
                                <input 
                                    type='password' 
                                    className={errorData?.password ? 'error' : ''} 
                                    autoComplete='off' 
                                    name='password' 
                                    value={memberData?.password} 
                                    onChange={(e)=>handleInput(e)}
                                    placeholder='Enter password'
                                />
                            </div>
                        </div>

                        <div className='modal-footer'>
                            <button className='btn secondary' onClick={()=>setShowPopup(false)}>Cancel</button>
                            <button className='btn primary' onClick={()=>saveMember()}>
                                {memberData?.id == "" ? "Add Member" : "Update Member"}
                            </button>
                        </div>
                    </div>
                </div>
            }

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default TeamManager;