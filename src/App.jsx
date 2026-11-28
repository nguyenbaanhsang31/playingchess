import { useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import {
  Activity, ArrowRight, ArrowUpRight, Bell, BookOpen,
  ChevronDown, CircleHelp, Crown, Flame, Grid2X2, History, LayoutDashboard,
  Menu, Play, Puzzle, Search, Settings2, Shield, Sparkles, Swords, Trophy,
  X, Zap,
} from 'lucide-react'
import './App.css'
import ChessPage from './features/chess/ChessPage.jsx'

const navigation = [
  { label: 'Home', to: '/', icon: LayoutDashboard },
  { label: 'Play', to: '/play?mode=ai', icon: Swords, badge: '2' },
  { label: 'Puzzles', icon: Puzzle, unavailable: true },
  { label: 'Learn', icon: BookOpen, unavailable: true },
]

const modes = [
  { title: 'Quick pairing', detail: 'Play against the computer', icon: Zap, tone: 'lime', tag: 'POPULAR', action: 'Play now', to: '/play?mode=ai' },
  { title: 'Play a friend', detail: 'Two players, one local board', icon: Swords, tone: 'violet', tag: '', action: 'Play locally', to: '/play?mode=pvp' },
  { title: 'Daily puzzle', detail: 'One position. One perfect move.', icon: Puzzle, tone: 'amber', tag: 'NEW', action: 'Coming soon' },
]

const matches = [
  { name: 'Noah Williams', handle: '@knightowl', result: 'Won', score: '+8', opening: 'Italian Game', time: '12 min ago', initials: 'NW', color: 'mint', rating: '1,248' },
  { name: 'Maya Chen', handle: '@mayamoves', result: 'Lost', score: '−6', opening: 'Queen’s Gambit', time: 'Yesterday', initials: 'MC', color: 'lavender', rating: '1,306' },
  { name: 'Leo Martin', handle: '@leom', result: 'Won', score: '+12', opening: 'Sicilian Defense', time: 'Yesterday', initials: 'LM', color: 'peach', rating: '1,182' },
]

function Sidebar({ onClose }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark"><Crown size={19} fill="currentColor" /></span><span>play<span className="brand-light">ing</span>chess</span></div>
    <div className="side-label">MENU</div>
    <nav className="side-nav" aria-label="Main navigation">
      {navigation.map(({ label, to, icon: Icon, badge }) => to ? <NavLink key={label} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
        <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{badge && <span className="nav-badge">{badge}</span>}
      </NavLink> : <span key={label} className="nav-link unavailable-link" aria-disabled="true" title="Not available yet"><Icon size={18} strokeWidth={1.8} /><span>{label}</span><small>SOON</small></span>)}
    </nav>
    <div className="side-label community-label">COMMUNITY</div>
    <nav className="side-nav" aria-label="Community navigation">
      <span className="nav-link unavailable-link" aria-disabled="true" title="Leaderboard is not available yet"><Trophy size={18} strokeWidth={1.8} /><span>Leaderboard</span><small>SOON</small></span>
      <span className="nav-link unavailable-link" aria-disabled="true" title="Personal game history is not available yet"><History size={18} strokeWidth={1.8} /><span>My games</span><small>SOON</small></span>
    </nav>
    <div className="sidebar-bottom">
      <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16} /></div><strong>Level up your game</strong><p>Unlock deeper insights and learn faster.</p><button type="button" disabled title="Plus features are not available yet">Explore Plus <ArrowRight size={14} /></button><span className="upgrade-orbit orbit-one"/><span className="upgrade-orbit orbit-two"/></div>
      <button className="nav-link side-settings" type="button" disabled title="Settings are not available yet"><Settings2 size={18} /><span>Settings</span></button>
      <button className="profile-mini" type="button" disabled title="Profile settings are not available yet"><span className="avatar avatar-me">A</span><span className="profile-copy"><strong>Alex Morgan</strong><small>1,284 rating</small></span><ChevronDown size={16} /></button>
    </div>
  </aside>
}

function Header({ onMenu }) {
  const isPlayPage = useLocation().pathname === '/play'
  return <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={onMenu}><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{isPlayPage ? 'Play' : 'Home'}</strong></div><div className="header-actions"><div className="online"><i/> 12,408 <span>online</span></div><button className="icon-button search-button" aria-label="Search" disabled title="Search is not available yet"><Search size={18} /></button><button className="icon-button notification-button" aria-label="Notifications" disabled title="Notifications are not available yet"><Bell size={18} /><i/></button><button className="header-avatar" aria-label="Your profile" disabled title="Profile is not available yet">A</button></div></header>
}

function Welcome() {
  return <section className="welcome-panel"><div className="welcome-content"><div className="eyebrow"><span className="eyebrow-dot"/> YOUR NEXT MOVE STARTS HERE</div><h1>Good afternoon,<br/><span>Alex.</span></h1><p>Every great game starts with a single move.<br className="desktop-break"/> Ready to make yours?</p><NavLink to="/play?mode=ai" className="primary-button"><Play size={16} fill="currentColor"/> Find a game <ArrowRight size={16}/></NavLink><div className="welcome-meta"><span><span className="live-dot"/> 12,408 players online</span><span className="meta-divider"/><span>Avg. wait <b>~8 sec</b></span></div></div><div className="hero-board" aria-hidden="true"><div className="board-glow"/><div className="chess-board">{['♜','♞','♝','♛','♚','♝','♞','♜','♟','♟','♟','','♟','♟','♟','♟','','','','♟','','','','','','','','','','♙','','','','','','♙','','','','','','','','','','','','♙','♙','♙','♙','','♙','♙','♙','♙','♖','♘','♗','♕','♔','♗','♘','♖'].map((piece, i) => <span key={i} className={`square ${(Math.floor(i / 8) + i % 8) % 2 ? 'dark' : 'light'} ${piece ? 'piece' : ''} ${i < 16 ? 'black-piece' : 'white-piece'}`}>{piece}</span>)}</div><div className="board-caption"><span className="caption-icon"><Activity size={14}/></span><span><b>Opening insight</b><small>Control the center early</small></span><span className="caption-spark">↗</span></div><div className="floating-rating"><span className="rating-crown"><Crown size={13}/></span><span><b>1,284</b><small>YOUR RATING</small></span><ArrowUpRight size={15} className="rating-arrow"/></div></div><span className="hero-grain"/></section>
}

function SectionHeading({ title, eyebrow, action, to, href, unavailable = false }) {
  const content = <>{action}<ArrowRight size={15}/></>
  return <div className="section-heading"><div><div className="section-eyebrow">{eyebrow}</div><h2>{title}</h2></div>{to ? <Link to={to} className="text-link">{content}</Link> : href ? <a href={href} className="text-link">{content}</a> : <span className={`text-link ${unavailable ? 'unavailable-action' : ''}`} aria-disabled={unavailable || undefined} title={unavailable ? 'Not available yet' : undefined}>{content}</span>}</div>
}

function QuickModes() {
  return <section className="modes-section"><SectionHeading eyebrow="PICK YOUR PACE" title="Jump into a game" action="All game modes" to="/play?mode=ai"/><div className="mode-grid">{modes.map(({ title, detail, icon: Icon, tone, tag, action, to }) => <article className={`mode-card ${tone}`} key={title}><div className="mode-card-top"><div className="mode-icon"><Icon size={18}/></div>{tag && <span className="mode-tag">{tag}</span>}</div><h3>{title}</h3><p>{detail}</p>{to ? <Link to={to} className="mode-action">{action}<ArrowRight size={15}/></Link> : <span className="mode-action unavailable-action" aria-disabled="true">{action}</span>}<span className="mode-decoration"/></article>)}</div></section>
}

function Stats() {
  return <section className="stats-section"><SectionHeading eyebrow="YOUR PROGRESS" title="The numbers so far" action="View insights" unavailable/><div className="stats-grid"><article className="stat-card"><div className="stat-top"><span className="stat-icon green"><Trophy size={17}/></span><span className="stat-change positive"><ArrowUpRight size={13}/> 12%</span></div><div className="stat-value">1,284</div><div className="stat-label">Rapid rating <span>·</span> <span className="muted">Top 18%</span></div><div className="stat-sparkline"><svg viewBox="0 0 170 34" preserveAspectRatio="none"><path d="M0 29 C16 26 17 22 29 24 S48 28 58 19 S73 25 84 16 S101 18 111 12 S130 18 140 8 S156 10 170 3"/><path className="spark-fill" d="M0 29 C16 26 17 22 29 24 S48 28 58 19 S73 25 84 16 S101 18 111 12 S130 18 140 8 S156 10 170 3 L170 34 L0 34Z"/></svg></div></article><article className="stat-card"><div className="stat-top"><span className="stat-icon purple"><Grid2X2 size={17}/></span><span className="stat-period">THIS WEEK</span></div><div className="stat-value">36<span className="value-unit"> games</span></div><div className="stat-label">Played this week <span>·</span> <span className="positive-text">+8 vs last week</span></div><div className="week-bars">{[35,55,42,75,50,86,59,69,93,61,73,45,82,67].map((height,i)=><i key={i} className={i === 8 ? 'bar-highlight' : ''} style={{height: `${height}%`}}/>)}</div></article><article className="stat-card"><div className="stat-top"><span className="stat-icon orange"><Flame size={17}/></span><span className="stat-period">PERSONAL BEST 12</span></div><div className="stat-value">7<span className="value-unit"> days</span></div><div className="stat-label">Current streak <span>·</span> <span className="muted">Keep it going!</span></div><div className="streak-days">{'MTWTFSS'.split('').map((day,i)=><div className={i < 5 ? 'day-done' : ''} key={i}><i>{i < 5 ? '✓' : ''}</i><small>{day}</small></div>)}</div></article></div></section>
}

function RecentMatches() {
  return <section className="matches-section" id="matches"><SectionHeading eyebrow="BACK IN THE GAME" title="Recent matches" action="Match history" unavailable/><div className="match-table"><div className="match-head"><span>OPPONENT</span><span>OPENING</span><span>RESULT</span><span>RATING</span><span>WHEN</span><span/></div>{matches.map(match=><div className="match-row" key={match.handle}><div className="opponent"><span className={`avatar avatar-${match.color}`}>{match.initials.slice(0,1)}</span><span><b>{match.name}</b><small>{match.handle}</small></span></div><div className="opening-name">{match.opening}</div><div><span className={`result-pill ${match.result.toLowerCase()}`}><i/>{match.result}</span></div><div className={`rating-delta ${match.result === 'Won' ? 'up' : 'down'}`}>{match.score}</div><div className="match-time">{match.time}</div><button className="row-arrow" aria-label={`View match with ${match.name}`} disabled title="Match details are not available yet"><ArrowRight size={15}/></button></div>)}</div></section>
}

function FeaturedContent() {
  return <section className="featured-section"><SectionHeading eyebrow="A LITTLE KNOWLEDGE GOES A LONG WAY" title="Worth a closer look" action="Explore learning" unavailable/><div className="featured-card"><div className="featured-art"><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><span className="art-piece">♞</span><span className="art-glint">✦</span><span className="art-square square-one"/><span className="art-square square-two"/></div><div className="featured-copy"><div className="content-category"><span/> OPENING GUIDE <span className="read-time">6 MIN READ</span></div><h3>The Italian Game:<br/>a quiet opening with sharp ideas</h3><p>Build a strong center, develop with purpose, and spot the moment to strike.</p><span className="featured-link unavailable-action" aria-disabled="true" title="Learning content is not available yet">Read the guide <ArrowRight size={15}/></span></div><div className="featured-number">01 <span>/ 08</span></div></div></section>
}

function Dashboard() {
  return <main className="main-content"><Welcome/><QuickModes/><Stats/><div className="lower-grid"><RecentMatches/><aside className="streak-card"><div className="streak-card-top"><div className="streak-badge"><Flame size={17}/></div><span>YOUR WEEKLY STREAK</span><button aria-label="Streak help" disabled title="Streak details are not available yet"><CircleHelp size={15}/></button></div><div className="streak-count">5 <span>of 7 days</span></div><p>You’re building a great habit.<br/>Two more days to your goal.</p><div className="progress-track"><i/></div><div className="progress-caption"><span>WEEKLY GOAL</span><b>71%</b></div><div className="streak-footer"><Shield size={14}/> Play one game today to keep it alive</div></aside></div><FeaturedContent/><footer className="page-footer"><span>© 2025 PlayingChess</span><span><span className="footer-unavailable">About</span><span className="footer-unavailable">Help center</span><span className="footer-unavailable">Privacy</span></span><span className="footer-status"><i/> All systems operational</span></footer></main>
}

function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <div className="app-shell"><div className={`sidebar-scrim ${menuOpen ? 'visible' : ''}`} onClick={() => setMenuOpen(false)}/><div className={menuOpen ? 'sidebar-wrap open' : 'sidebar-wrap'}><button className="close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button><Sidebar onClose={() => setMenuOpen(false)}/></div><div className="app-main"><Header onMenu={() => setMenuOpen(true)}/><Routes><Route path="/" element={<Dashboard/>}/><Route path="/play" element={<ChessPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></div></div>
}

export default function App() { return <BrowserRouter><AppShell/></BrowserRouter> }
