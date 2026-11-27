import { ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, Building2, Check, ChevronDown, Compass, MapPin, Search, SlidersHorizontal, Sparkles, Users, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'

export function Brand({ light = false }) { return <a className={`brand ${light ? 'brand-light' : ''}`} href="#/" aria-label="NexusHire home"><span className="brand-mark"><Compass size={18}/></span><span>NexusHire<span className="brand-dot">.</span></span></a> }

export function Header({ role = 'guest' }) {
  const { user, logout } = useAuth()
  const activeRole = user?.role || role
  const dashboard = activeRole === 'recruiter' ? '#/recruiter' : activeRole === 'admin' ? '#/admin' : '#/seeker'
  return <header className="topbar"><Brand/><nav className="nav-links" aria-label="Main navigation"><a href="#/jobs">Find jobs</a><a href="#/companies">Companies</a><a href="#/advice">Career advice</a><a href="#/recruiter">For employers</a></nav><div className="nav-actions">{user ? <><a className="login-link" href={dashboard}>My workspace</a><button className="button button-dark button-small" type="button" onClick={logout}>Sign out</button></> : <><a className="login-link" href="#/login">Log in</a><a className="button button-dark button-small" href="#/register">Create account <ArrowUpRight size={15}/></a></>}<a className="dashboard-shortcut" href={dashboard} aria-label="Open dashboard"><Users size={17}/></a><button className="mobile-menu" aria-label="Open navigation" onClick={() => document.body.classList.toggle('menu-open')}><span/><span/><span/></button></div></header>
}
export function Footer() { return <footer className="footer"><Brand/><span>Make your next move a good one.</span><div><a href="#/jobs">Browse jobs</a><a href="#/register">Join NexusHire</a></div><span>© 2025 NexusHire</span></footer> }

export function Button({ children, variant = 'dark', className = '', ...props }) { return <button className={`button button-${variant} ${className}`} {...props}>{children}</button> }

export function JobCard({ job, compact = false }) { return <a className={`job-card ${compact ? 'job-card-compact' : ''}`} href={`#/jobs/${job.id}`}><div className="job-card-head"><span className={`company-mark ${job.tone}`}>{job.logo}</span><span className="job-posted">{job.posted}</span></div><div className="job-copy"><span className="job-category">{job.category}</span><h3>{job.title}</h3><p className="job-company">{job.company}<span> · </span>{job.location}</p></div><div className="job-tags"><span>{job.type}</span><span>{job.level}</span></div><div className="job-card-bottom"><b>{job.salary}</b><ArrowUpRight size={17}/></div></a> }

export function SectionTitle({ eyebrow, title, description, action }) { return <div className="section-heading"><div><div className="eyebrow muted">{eyebrow}</div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div> }

export function SearchBar({ initial = '', onSearch, compact = false }) { const submit = (event) => { event.preventDefault(); onSearch?.(event.currentTarget.elements.keyword.value, event.currentTarget.elements.location.value) }; return <form className={`search-panel ${compact ? 'search-panel-compact' : ''}`} onSubmit={submit}><label className="search-field"><Search size={18}/><input name="keyword" aria-label="Job title or keyword" placeholder="Job title, skill, or company" defaultValue={initial}/></label><label className="search-field location-field"><MapPin size={18}/><input name="location" aria-label="Location" placeholder="City or remote"/><ChevronDown size={15}/></label><Button variant="green" type="submit">Search jobs <ArrowRight size={16}/></Button></form> }

export function PageShell({ children, wide = false }) { return <main className={`page-shell ${wide ? 'page-shell-wide' : ''}`}>{children}</main> }

export function DashboardLayout({ active, title, subtitle, children, role = 'seeker' }) {
 const { logout, user } = useAuth()
 const displayName = user?.name || (role === 'recruiter' ? 'Alex Chen' : role === 'admin' ? 'Administrator' : 'Jamie Davis')
 const initials = displayName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
 const links = role === 'seeker' ? [['Overview','#/seeker','▦'],['My applications','#/seeker#applications','↗'],['My profile','#/seeker#profile','◉'],['Browse jobs','#/jobs','♡']] : role === 'admin' ? [['Overview','#/admin','▦'],['Users','#/admin#users','♙'],['Jobs','#/admin#jobs','▤'],['Reports','#/admin#activity','⌁']] : [['Overview','#/recruiter','▦'],['My jobs','#/recruiter#my-jobs','▤'],['Applicants','#/recruiter#applicants','♙'],['Company profile','#/companies','◈']]
 return <><div className="dashboard-top"><div className="dashboard-top-inner"><Brand/><div className="dashboard-top-right"><a href="#/jobs">Browse jobs</a><button aria-label="Notifications" className="icon-button"><Bell size={18}/><i/></button><a className="profile-chip" href={role === 'recruiter' ? '#/recruiter' : role === 'admin' ? '#/admin' : '#/seeker'}><span className="profile-avatar">{initials}</span><span>{displayName}</span><ChevronDown size={14}/></a></div></div></div><div className="dashboard-wrap"><aside className="dashboard-sidebar"><div className="sidebar-user"><span className={`profile-avatar avatar-large ${role}`}>{initials}</span><div><b>{displayName}</b><small>{role === 'recruiter' ? 'Recruiter account' : role === 'admin' ? 'Platform admin' : 'Job seeker account'}</small></div></div><div className="sidebar-label">WORKSPACE</div><nav className="sidebar-nav">{links.map(([label, href, icon], i) => <a key={`${label}-${i}`} className={active === label ? 'selected' : ''} href={href}><span className="side-icon">{icon}</span>{label}{label === 'My applications' && <span className="side-count">3</span>}</a>)}</nav><div className="sidebar-help"><span className="help-spark"><Sparkles size={17}/></span><b>Need a hand?</b><p>Our team is here to help with your next move.</p><a href="#/advice">Visit help center <ArrowRight size={14}/></a></div><button className="sidebar-signout" type="button" onClick={logout}>Sign out</button></aside><main className="dashboard-main"><div className="dash-heading"><div><div className="eyebrow muted">{role === 'admin' ? 'PLATFORM MANAGEMENT' : role === 'recruiter' ? 'RECRUITER WORKSPACE' : 'YOUR CAREER SPACE'}</div><h1>{title}</h1><p>{subtitle}</p></div><div className="dash-heading-actions">{role === 'recruiter' && <span className="workspace-tag">Recruitment workspace</span>}{role === 'seeker' && <a className="button button-green" href="#/jobs">Find a job <ArrowRight size={15}/></a>}</div></div>{children}</main></div></> }

export function EmptyState({ icon: Icon = BriefcaseBusiness, title, children }) { return <div className="empty-state"><span><Icon size={22}/></span><h3>{title}</h3><p>{children}</p></div> }









