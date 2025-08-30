import React, { useEffect, useRef, useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { jwtDecode } from 'jwt-decode'
import { useNavigate } from 'react-router-dom'
import './Login.css'

const Login = () => {
  const navigate = useNavigate()
  const [animate, setAnimate] = useState(true)
  const canvasRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(false)
      setTimeout(() => setAnimate(true), 100)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let particles = []
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    for (let i = 0; i < 300; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        radius: Math.random() * 2 + 1,
        dx: (Math.random() - 0.5) * 1,
        dy: (Math.random() - 0.5) * 1,
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      particles.forEach((p) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff33'
        ctx.fill()
      })
    }

    const update = () => {
      particles.forEach((p) => {
        p.x += p.dx
        p.y += p.dy

        if (p.x < 0 || p.x > w) p.dx *= -1
        if (p.y < 0 || p.y > h) p.dy *= -1
      })
    }

    const animateCanvas = () => {
      draw()
      update()
      requestAnimationFrame(animateCanvas)
    }

    animateCanvas()

    const handleResize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential)
    localStorage.setItem('user', JSON.stringify(decoded))
    navigate('/dashboard')
  }

  const handleError = () => {
    console.error('Login Failed')
  }

  return (
    <div className="login-page">
      <canvas ref={canvasRef} className="bg-canvas"></canvas>
      <div className="login-box">
        <h1 className="welcome-line">
          Welcome to{' '}
          <span className="healvia-logo">
            <span className={`heal ${animate ? 'fade-in-heal' : ''}`}>Heal</span>
            <span className={`via ${animate ? 'fade-in-via' : ''}`}>via</span>
          </span>
        </h1>
        <h2 className="login-heading">Login with Google</h2>
        <div className="google-login-button">
          <GoogleLogin onSuccess={handleSuccess} onError={handleError} />
        </div>
      </div>
    </div>
  )
}

export default Login;
