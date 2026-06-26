import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

import "./Register.css";

import { registerUser } from "../services/authService";

function Register() {

  const navigate = useNavigate();

  const [showPassword,setShowPassword]=useState(false);
  const [showConfirm,setShowConfirm]=useState(false);

  const [formData,setFormData]=useState({
    name:"",
    email:"",
    password:"",
    confirmPassword:"",
  });

  const [loading,setLoading]=useState(false);

  const handleChange=(e)=>{
    setFormData({
      ...formData,
      [e.target.name]:e.target.value,
    });
  };

  const handleSubmit=async(e)=>{
    e.preventDefault();

    if(formData.password!==formData.confirmPassword){
      return alert("Passwords do not match");
    }

    try{

      setLoading(true);

      await registerUser({
        name:formData.name,
        email:formData.email,
        password:formData.password,
      });

      alert("Registration Successful!");

      navigate("/login");

    }catch(error){

      alert(
        error.response?.data?.message ||
        "Registration Failed"
      );

    }finally{
      setLoading(false);
    }
  };

  return(

<div className="login-page">

<div className="login-left">

<div className="brand">

<div className="brand-logo">
TV
</div>

<h1>TaskVerse</h1>

<p>

Create your workspace,
invite your team,
manage projects and
deliver work faster.

</p>

</div>

</div>

<div className="login-right">

<form
className="login-card"
onSubmit={handleSubmit}
>

<h2>Create Account</h2>

<p>

Join your team on TaskVerse.

</p>

<div className="input-group">

<FaUser className="input-icon"/>

<input
type="text"
name="name"
placeholder="Full Name"
value={formData.name}
onChange={handleChange}
required
/>

</div>

<div className="input-group">

<FaEnvelope className="input-icon"/>

<input
type="email"
name="email"
placeholder="Email Address"
value={formData.email}
onChange={handleChange}
required
/>

</div>

<div className="input-group">

<FaLock className="input-icon"/>

<input
type={showPassword?"text":"password"}
name="password"
placeholder="Password"
value={formData.password}
onChange={handleChange}
required
/>



<button
type="button"
className="eye-btn"
onClick={()=>setShowPassword(!showPassword)}
>

{showPassword?<FaEyeSlash/>:<FaEye/>}

</button>

</div>

<div className="input-group">

<FaLock className="input-icon"/>

<input
type={showConfirm?"text":"password"}
name="confirmPassword"
placeholder="Confirm Password"
value={formData.confirmPassword}
onChange={handleChange}
required
/>

<button
type="button"
className="eye-btn"
onClick={()=>setShowConfirm(!showConfirm)}
>

{showConfirm?<FaEyeSlash/>:<FaEye/>}

</button>

</div>

<button
className="login-btn"
disabled={loading}
>

{loading?"Creating...":"Create Account"}

</button>

<div className="register-link">

Already have an account?

<Link to="/login">

Login

</Link>

</div>

</form>

</div>

</div>

  );
}

export default Register;