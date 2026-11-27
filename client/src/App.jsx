import { useEffect, useState } from 'react'
import { ArrowRight, Compass, FileText, Sparkles } from 'lucide-react'
import { Header, Footer, PageShell } from './components/ui.jsx'
import { HomePage, JobsPage, JobDetailsPage, SeekerDashboard, RecruiterDashboard, AdminDashboard } from './pages/index.jsx'
import AuthPage from './pages/AuthPage.jsx'
import { useAuth } from './auth/AuthContext.jsx'

function routeNow() { return window.location.hash.replace(/^#\/?/, '').split('#')[0] }
function InfoPage({ kind }) {
 const [sent,setSent]=useState(false)
 const companies=kind==='companies', advice=kind==='advice'
 const title=companies?'Meet your next team':advice?'A little advice for the road':kind==='forgot'?'Reset your password':'Thoughtful details matter.'
 const cards=companies?[['Linear','Thoughtful tools for teams','L','violet'],['Vercel','Building the web’s next chapter','▲','dark'],['Studio Freight','Independent by design','S','green']]:[['Make your profile work for you','Keep your experience clear, specific, and focused on the impact you made.',<FileText size={20}/>,'blue'],['Find the right fit','A great role should make room for your strengths and the way you like to work.',<Compass size={20}/>,'green'],['Start a good conversation','Get to know the team and ask questions that help you picture your day-to-day.',<Sparkles size={20}/>,'orange']]
 if(kind==='forgot') return <PageShell><section className="forgot-card"><div className="auth-icon"><FileText size={19}/></div><h1>Reset your password</h1>{sent?<p>If that email belongs to an account, a reset link would be sent in the full product. This is a frontend demo.</p>:<><p>Enter your email and we’ll help you get back into your account.</p><form onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Email address<input type="email" required placeholder="you@example.com"/></label><button className="button button-green" type="submit">Send reset link <ArrowRight size={15}/></button></form></>}<a href="#/login">Back to log in</a></section></PageShell>
 return <PageShell><section className="info-hero"><div className="eyebrow"><span className="live-dot"/> NEXUSHIRE COMMUNITY</div><h1>{title}</h1><p>{companies?'Discover teams building thoughtful products and better ways to work.':advice?'Practical ideas for finding a role, telling your story, and making your next move.':'We’re making space for the details that help people do their best work.'}</p><a className="button button-dark" href="#/jobs">Explore open roles <ArrowRight size={15}/></a></section><section className="info-grid">{cards.map(([name,detail,mark,tone])=><article className="info-card" key={name}><span className={`company-mark ${tone}`}>{mark}</span><h2>{name}</h2><p>{detail}</p>{companies&&<a href="#/jobs">See open roles <ArrowRight size={14}/></a>}</article>)}</section></PageShell>
}
function DashboardGate({ role, children }) {
 const { user, loading } = useAuth()
 const expectedRole = role === 'seeker' ? 'jobSeeker' : role
 useEffect(() => {
  if (loading) return
  if (!user) window.location.hash = '#/login'
  else if (user.role !== expectedRole) window.location.hash = user.role === 'admin' ? '#/admin' : user.role === 'recruiter' ? '#/recruiter' : '#/seeker'
 }, [loading, user, expectedRole])
 if (loading || !user || user.role !== expectedRole) return <main className="auth-loading" role="status">Checking your account�</main>
 return children
}

function App() {
 const [route,setRoute]=useState(routeNow)
 useEffect(()=>{const update=()=>{const hash=window.location.hash;setRoute(routeNow());document.body.classList.remove('menu-open');window.scrollTo(0,0);const anchor=hash.split('#')[2];if(anchor)setTimeout(()=>document.getElementById(anchor)?.scrollIntoView({behavior:'smooth'}),60)};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[])
 const clean=route.split('?')[0], dashboard=['seeker','recruiter','admin'].includes(clean)
 let page
 if(clean===''||clean==='home')page=<HomePage/>
 else if(clean==='jobs')page=<JobsPage key={route}/>
 else if(clean.startsWith('jobs/'))page=<JobDetailsPage id={clean.split('/')[1]}/>
 else if(clean==='login'||clean==='register')page=<AuthPage mode={clean}/>
 else if(clean==='seeker')page=<DashboardGate role="seeker"><SeekerDashboard/></DashboardGate>
 else if(clean==='recruiter')page=<DashboardGate role="recruiter"><RecruiterDashboard/></DashboardGate>
 else if(clean==='admin')page=<DashboardGate role="admin"><AdminDashboard/></DashboardGate>
 else page=<InfoPage kind={clean}/>
 return <>{!dashboard&&<Header/>}{page}{!dashboard&&<Footer/>}</>
}
export default App
