import { useEffect, useRef, useState } from 'react';
import { imgurl, callApi, apibaseurl } from './lib';
import './App.css';
import ProgressBar from './components/ProgressBar.jsx';

const App = () => {
    const [isSignin, setIsSignIn] = useState(true);
    const finput = useRef();
    const [isProgress, setIsProgress] = useState(false);
    const [errorData, setErrorData] = useState({});

    const [signupData, setSignupData] = useState({
        fullname: "",
        phone: "",
        email: "",
        password: "",
        retypepassword: ""
    });

    const [signinData, setSigninData] = useState({
        username: "",
        password: ""
    });

    useEffect(()=>{
        setTimeout(() => {finput.current?.focus();}, 0);
    }, [isSignin]);

    function switchWindow(){
        setIsSignIn(prev => !prev);
        setErrorData({});
        setSigninData({
            username: "",
            password: ""
        });

        setSignupData({
            fullname: "",
            phone: "",
            email: "",
            password: "",
            retypepassword: ""
        });
    }

    function handleSigninInput(e){
        const {name, value} = e.target;
        setSigninData({...signinData, [name]: value});
    }

    function handleSignupInput(e){
        const {name, value} = e.target;
        setSignupData({...signupData, [name]: value});
    }

    function validateSignup(){
        let errors = {};
        if(signupData.fullname === "") errors.fullname = true;
        if(signupData.phone === "") errors.phone = true;
        if(signupData.email === "") errors.email = true;
        if(signupData.password === "") errors.password = true;
        if(signupData.retypepassword === "" || signupData.password !== signupData.retypepassword) errors.retypepassword = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function validateSignin(){
        let errors = {};
        if(signinData.username === "") errors.username = true;
        if(signinData.password === "") errors.password = true;
        setErrorData(errors);
        return Object.keys(errors).length > 0;
    }

    function signin(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignin())
            return;

        setIsProgress(true);
        callApi("POST", apibaseurl + "/authservice/signin", signinData, null, signinResponseHandler);
    }

    function signup(){
        /*Connect backend using callApi() function from lib.js
        Refer lib.js for callApi() parameters*/
        if(validateSignup())
            return;

        setIsProgress(true);
        callApi("POST", apibaseurl + "/authservice/signup", signupData, null, signupResponseHandler);
    }

    function signinResponseHandler(res){
        setIsProgress(false);
        if(res.code != 200)
            alert(res.message);
        else{
            localStorage.setItem("token", res.jwt);     
            window.location.replace("/home");
        }  
    }

    function signupResponseHandler(res){
        alert(res.message);
        setIsProgress(false);
        setSignupData({
            fullname: "",
            phone: "",
            email: "",
            password: "",
            retypepassword: ""
        });
        finput.current?.focus();
    }

    return (
        <div className='app'>
            <div className='auth-container'>
                {/* Left Side - Calendar Illustration & Branding */}
                <div className='auth-left'>
                    <div className='auth-left-content'>
                        <div className='brand-logo'>
                            <div className='logo-icon'>📅</div>
                            <div className='brand-name'>EventFlow Pro</div>
                            <div className='brand-tagline'>Smart Event Management</div>
                        </div>
                        
                        <div className='calendar-illustration'>
                            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                                <g opacity="0.1">
                                    <rect x="20" y="30" width="160" height="140" rx="12" fill="white" stroke="white" strokeWidth="2"/>
                                    <line x1="20" y1="60" x2="180" y2="60" stroke="white" strokeWidth="2"/>
                                    <circle cx="50" cy="90" r="6" fill="white"/>
                                    <circle cx="100" cy="90" r="6" fill="white"/>
                                    <circle cx="150" cy="90" r="6" fill="white"/>
                                    <circle cx="50" cy="130" r="6" fill="white"/>
                                    <circle cx="100" cy="130" r="6" fill="white"/>
                                </g>
                            </svg>
                        </div>

                        <div className='features-list'>
                            <div className='feature-item'>
                                <span className='feature-icon'>✓</span>
                                <span>Seamless Event Scheduling</span>
                            </div>
                            <div className='feature-item'>
                                <span className='feature-icon'>✓</span>
                                <span>Team Collaboration Tools</span>
                            </div>
                            <div className='feature-item'>
                                <span className='feature-icon'>✓</span>
                                <span>Smart Calendar Views</span>
                            </div>
                            <div className='feature-item'>
                                <span className='feature-icon'>✓</span>
                                <span>Real-time Analytics</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Glassmorphism Login Card */}
                <div className='auth-right'>
                    <div className='auth-card glass-effect' key={isSignin ? "signin" : "signup"}>
                        <div className='auth-card-header'>
                            <h1>{isSignin ? "Welcome Back" : "Join EventFlow"}</h1>
                            <p>{isSignin ? "Log in to manage your events" : "Create your account to get started"}</p>
                        </div>

                        <div className='auth-card-content'>
                            {isSignin ? 
                                <>
                                    <div className='form-group'>
                                        <label>Email Address</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='text' 
                                                ref={finput} 
                                                className={errorData.username ? 'error' : ''} 
                                                placeholder='you@example.com' 
                                                autoComplete='off' 
                                                name="username" 
                                                value={signinData.username} 
                                                onChange={(e)=>handleSigninInput(e)} 
                                            />
                                        </div>
                                    </div>

                                    <div className='form-group'>
                                        <label>Password</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='password' 
                                                className={errorData.password ? 'error' : ''} 
                                                placeholder='••••••••' 
                                                name='password' 
                                                value={signinData.password} 
                                                onChange={(e)=>handleSigninInput(e)} 
                                            />
                                        </div>
                                    </div>

                                    <div className='form-footer'>
                                        <span className='forgot-link'>Forgot Password?</span>
                                    </div>

                                    <button className='auth-btn primary' onClick={()=>signin()}>
                                        Sign In
                                    </button>

                                    <div className='auth-toggle'>
                                        Don't have an account? 
                                        <span onClick={()=>switchWindow()}> Create one</span>
                                    </div>
                                </>
                            :
                                <>
                                    <div className='form-group'>
                                        <label>Full Name</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='text' 
                                                ref={finput} 
                                                className={errorData.fullname ? 'error' : ''}  
                                                placeholder='John Doe' 
                                                autoComplete='off' 
                                                name='fullname' 
                                                value={signupData.fullname} 
                                                onChange={(e)=>handleSignupInput(e)} 
                                            />
                                            <span className='input-icon'>👤</span>
                                        </div>
                                    </div>

                                    <div className='form-group'>
                                        <label>Mobile Number</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='text' 
                                                className={errorData.phone ? 'error' : ''} 
                                                placeholder='+1 (555) 123-4567' 
                                                autoComplete='off' 
                                                name='phone' 
                                                value={signupData.phone} 
                                                onChange={(e)=>handleSignupInput(e)} 
                                            />
                                            <span className='input-icon'>📱</span>
                                        </div>
                                    </div>

                                    <div className='form-group'>
                                        <label>Email Address</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='text' 
                                                className={errorData.email ? 'error' : ''} 
                                                placeholder='you@example.com' 
                                                autoComplete='off' 
                                                name='email' 
                                                value={signupData.email} 
                                                onChange={(e)=>handleSignupInput(e)} 
                                            />
                                            <span className='input-icon'>✉️</span>
                                        </div>
                                    </div>

                                    <div className='form-group'>
                                        <label>Password</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='password' 
                                                className={errorData.password ? 'error' : ''} 
                                                placeholder='••••••••' 
                                                autoComplete='off' 
                                                name='password' 
                                                value={signupData.password} 
                                                onChange={(e)=>handleSignupInput(e)} 
                                            />
                                            <span className='input-icon'>🔒</span>
                                        </div>
                                    </div>

                                    <div className='form-group'>
                                        <label>Confirm Password</label>
                                        <div className='input-wrapper'>
                                            <input 
                                                type='password' 
                                                className={errorData.retypepassword ? 'error' : ''} 
                                                placeholder='••••••••' 
                                                autoComplete='off' 
                                                name='retypepassword' 
                                                value={signupData.retypepassword} 
                                                onChange={(e)=>handleSignupInput(e)} 
                                            />
                                            <span className='input-icon'>🔒</span>
                                        </div>
                                    </div>

                                    <button className='auth-btn primary' onClick={()=>signup()}>
                                        Create Account
                                    </button>

                                    <div className='auth-toggle'>
                                        Already have an account? 
                                        <span onClick={()=>switchWindow()}> Sign in</span>
                                    </div>
                                </>
                            }
                        </div>

                        <div className='auth-card-footer'>
                            © 2026 EventFlow Pro. All rights reserved.
                        </div>
                    </div>
                </div>
            </div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default App;
