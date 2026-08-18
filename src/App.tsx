import { useMemo, useState } from 'react';
import { Bell, Bookmark, BriefcaseBusiness, ChevronDown, ChevronLeft, ChevronRight, Clock3, MapPin, Menu, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { jobs as seedJobs } from './data';
import type { Job } from './types';

const filters = ['Date posted', 'Salary', 'Experience level', 'Company', 'Remote'];

function Header({ savedOnly, onSavedOnly }: { savedOnly: boolean; onSavedOnly: () => void }) {
  const [open, setOpen] = useState(false);
  return <header className="topbar">
    <div className="nav shell">
      <button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setOpen(!open)}><Menu size={21}/></button>
      <a className="brand" href="#"><span className="brand-mark">J</span><span>jobnova</span></a>
      <nav className={open ? 'navlinks open' : 'navlinks'}>
        <a className="active" href="#jobs">Find jobs</a><button className={savedOnly ? 'active link-button' : 'link-button'} onClick={onSavedOnly}>Saved jobs</button><a href="#applications">Applications</a>
      </nav>
      <div className="nav-actions"><button className="icon-button" aria-label="Notifications"><Bell size={20}/><i/></button><button className="avatar">AR</button><ChevronDown className="desktop" size={16}/></div>
    </div>
  </header>;
}

function SearchBar({ query, setQuery, location, setLocation }: { query: string; setQuery: (v:string)=>void; location:string; setLocation:(v:string)=>void }) {
  return <section className="search-wrap">
    <div className="shell search-grid">
      <label className="search-field"><Search size={20}/><span><small>What</small><input aria-label="Job title or keyword" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Job title, keyword, or company"/></span></label>
      <label className="search-field"><MapPin size={20}/><span><small>Where</small><input aria-label="Location" value={location} onChange={e=>setLocation(e.target.value)} placeholder="City, state, or remote"/></span></label>
      <button className="search-button"><Search size={19}/>Search jobs</button>
    </div>
  </section>;
}

function JobCard({ job, selected, saved, onSelect, onSave }: { job:Job; selected:boolean; saved:boolean; onSelect:()=>void; onSave:()=>void }) {
  return <article className={`job-card ${selected ? 'selected' : ''}`} onClick={onSelect} tabIndex={0} onKeyDown={e => e.key === 'Enter' && onSelect()}>
    <div className="card-head"><div className={`company-logo logo-${job.company.toLowerCase()}`}>{job.logo}</div><button aria-label={saved?'Remove saved job':'Save job'} className={`save-button ${saved?'saved':''}`} onClick={e=>{e.stopPropagation();onSave();}}><Bookmark size={20} fill={saved?'currentColor':'none'}/></button></div>
    <h2>{job.title}</h2><p className="company">{job.company}</p>
    <div className="meta"><span><MapPin size={15}/>{job.location}</span><span><BriefcaseBusiness size={15}/>{job.workplace}</span></div>
    <div className="chips"><span>{job.salary}</span><span>{job.schedule}</span></div>
    <p className="summary">{job.description}</p>
    <div className="card-foot"><span>{job.posted}</span>{job.easyApply && <strong><Sparkles size={14}/>Easy apply</strong>}</div>
  </article>;
}

function Detail({ job, saved, onSave, close }: {job:Job;saved:boolean;onSave:()=>void;close:()=>void}) {
  const [applied, setApplied] = useState(false);
  return <aside className="detail-panel">
    <button className="detail-close icon-button" onClick={close} aria-label="Close details"><X size={21}/></button>
    <div className="detail-top"><div className={`company-logo large logo-${job.company.toLowerCase()}`}>{job.logo}</div><div className="match"><Sparkles size={15}/>{job.match}% match</div></div>
    <h1>{job.title}</h1><p className="detail-company">{job.company} · {job.location}</p>
    <div className="detail-actions"><button className="primary" onClick={()=>setApplied(true)}>{applied ? 'Application started' : 'Apply now'}</button><button className={`outline ${saved?'saved':''}`} onClick={onSave}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button></div>
    {applied && <div className="notice"><Clock3 size={18}/><span>Your application is marked <b>in progress</b>. Complete the Indeed flow to submit.</span></div>}
    <div className="facts"><div><small>Salary</small><b>{job.salary}</b></div><div><small>Job type</small><b>{job.schedule}</b></div><div><small>Workplace</small><b>{job.workplace}</b></div></div>
    <section className="detail-section"><h3>About the role</h3><p>{job.description}</p><p>You’ll collaborate with a focused team, move quickly from ideas to shipped work, and help define the product and engineering culture.</p></section>
    <section className="detail-section"><h3>What you’ll bring</h3><ul><li>4+ years building and shipping customer-facing software</li><li>Strong product sense and clear communication</li><li>Experience across modern web application architecture</li></ul></section>
    <section className="detail-section"><h3>Skills</h3><div className="chips">{job.tags.map(t=><span key={t}>{t}</span>)}</div></section>
  </aside>;
}

export function App() {
  const [query,setQuery]=useState(''); const [location,setLocation]=useState(''); const [selected,setSelected]=useState(seedJobs[0].id);
  const [saved,setSaved]=useState<Set<string>>(new Set(['jn-003'])); const [savedOnly,setSavedOnly]=useState(false); const [mobileDetail,setMobileDetail]=useState(false);
  const visible=useMemo(()=>seedJobs.filter(j=>(!savedOnly||saved.has(j.id)) && `${j.title} ${j.company} ${j.tags}`.toLowerCase().includes(query.toLowerCase()) && `${j.location} ${j.workplace}`.toLowerCase().includes(location.toLowerCase())),[query,location,saved,savedOnly]);
  const current=seedJobs.find(j=>j.id===selected) ?? visible[0];
  const toggleSave=(id:string)=>setSaved(old=>{const next=new Set(old);next.has(id)?next.delete(id):next.add(id);return next;});
  return <><Header savedOnly={savedOnly} onSavedOnly={()=>setSavedOnly(v=>!v)}/><SearchBar {...{query,setQuery,location,setLocation}}/>
    <main id="jobs" className="shell main">
      <div className="filter-row"><button className="filter-mobile"><SlidersHorizontal size={17}/>Filters</button>{filters.map(f=><button key={f}>{f}<ChevronDown size={15}/></button>)}</div>
      <div className="heading"><div><p className="eyebrow">RECOMMENDED FOR YOU</p><h1>{savedOnly?'Your saved jobs':'Jobs picked for you'}</h1><p>{visible.length} roles based on your profile and preferences</p></div><label>Sort by: <select><option>Best match</option><option>Newest</option><option>Salary</option></select></label></div>
      <div className="content-grid"><section className="job-list" aria-label="Job results">{visible.length?visible.map(job=><JobCard key={job.id} job={job} selected={selected===job.id} saved={saved.has(job.id)} onSave={()=>toggleSave(job.id)} onSelect={()=>{setSelected(job.id);setMobileDetail(true)}}/>):<div className="empty"><Search size={28}/><h2>No jobs found</h2><p>Try removing a filter or searching for another role.</p></div>}<div className="pagination"><button><ChevronLeft size={18}/></button><button className="page">1</button><button>2</button><button>3</button><button><ChevronRight size={18}/></button></div></section>
      {current&&<div className={`detail-wrap ${mobileDetail?'mobile-open':''}`}><Detail job={current} saved={saved.has(current.id)} onSave={()=>toggleSave(current.id)} close={()=>setMobileDetail(false)}/></div>}</div>
    </main>
    <nav className="mobile-nav"><a className="active" href="#jobs"><Search size={20}/><span>Jobs</span></a><button onClick={()=>setSavedOnly(v=>!v)}><Bookmark size={20}/><span>Saved</span></button><a href="#applications"><BriefcaseBusiness size={20}/><span>Applications</span></a><a href="#profile"><span className="mini-avatar">AR</span><span>Profile</span></a></nav>
  </>;
}
