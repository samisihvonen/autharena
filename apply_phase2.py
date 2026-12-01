#!/usr/bin/env python3
"""Apply the Auth-Arena Phase 2 frontend changes with guarded, backed-up edits."""
from pathlib import Path
import re
import shutil
import sys

ROOT = Path.cwd()
APP = ROOT / "frontend/src/App.tsx"
CSS = ROOT / "frontend/src/App.css"
SOURCE = Path(__file__).resolve().parent / "frontend/src"

if not APP.is_file() or not CSS.is_file():
    sys.exit("Run this script from the Auth-Arena repository root (frontend/src/App.tsx not found).")

app = APP.read_text(encoding="utf-8")
css = CSS.read_text(encoding="utf-8")

# Verify the target is the audited App.tsx generation before changing anything.
required = ["const navItems: NavItem[] = [", "<Routes>", "<div className=\"top-actions\">", "import './App.css'"]
missing = [token for token in required if token not in app]
if missing:
    sys.exit("App.tsx does not match the audited structure; no files changed. Missing: " + ", ".join(missing))

new_icon_import = """import {
  Activity, Bot, CircleDot, LayoutDashboard,
  Play, Plus, Settings, Shield,
  X, Save, LogOut, Lock, User,
} from 'lucide-react'"""
app, count = re.subn(r"import \{\n  Activity, Bot, ChevronDown, CircleDot, Cpu, Database,\n  FlaskConical, Gauge, LayoutDashboard, Medal,\n  Play, Plus, Search, Settings, Shield, ShieldAlert, ShieldCheck,\n  X, Save, LogOut, Lock, User,\n\} from 'lucide-react'", new_icon_import, app, count=1)
if count != 1:
    sys.exit("Could not safely update the icon imports; no files changed.")

app, count = re.subn(
    r"import '\./App\.css'\n",
    "import './App.css'\nimport { HomePage } from './HomePage'\nimport { AgentActivityPage } from './AgentActivityPage'\n",
    app, count=1,
)
if count != 1:
    sys.exit("Could not add page imports; no files changed.")

app, count = app.replace(
    "  OverviewPage, ModelRegistryPage, ExperimentManagerPage,\n  LeaderboardPage, ResultsPage, PlaceholderPage,",
    "  ModelRegistryPage, ExperimentManagerPage,\n  LeaderboardPage, ResultsPage, PlaceholderPage,",
    1,
), 1
if count != 1:
    sys.exit("Could not remove the now-unused OverviewPage import; no files changed.")

nav = """const navItems: NavItem[] = [
  { label: 'Etusivu', icon: LayoutDashboard, path: '/' },
  { label: 'Agenttien työskentely', icon: Bot, path: '/activity' },
  { label: 'Tulokset', icon: Activity, path: '/results' },
  { label: 'Asetukset', icon: Settings, path: '/settings' },
]"""
app, count = re.subn(r"const navItems: NavItem\[\] = \[.*?\n\]", nav, app, count=1, flags=re.S)
if count != 1:
    sys.exit("Could not safely replace the navigation; no files changed.")

# Remove demo search, fake user identity and decorative notification indicator.
def replace_top_actions(match: re.Match[str]) -> str:
    inner_indent, header_indent = match.group(1), match.group(2)
    return (
        f'{inner_indent}<div className="top-actions">\n'
        f'{inner_indent}  <button className="icon-button" aria-label="Kirjaudu ulos" onClick={{onLogout}}><LogOut size={{17}} /></button>\n'
        f'{inner_indent}</div>\n{header_indent}</header>'
    )

app, count = re.subn(
    r'(?m)^(\s*)<div className="top-actions">[\s\S]*?^(\s*)</header>',
    replace_top_actions, app, count=1,
)
if count != 1:
    sys.exit("Could not safely simplify the top bar; no files changed.")

# Remove the decorative, hard-coded 72% status bar; retain the backend health signal.
def replace_lab_status(match: re.Match[str]) -> str:
    block_indent, aside_indent = match.group(1), match.group(2)
    child_indent = block_indent + '  '
    return (
        f'{block_indent}<div className="lab-status">\n'
        f'{child_indent}<div className="status-row"><CircleDot size={{12}} /><span>LAB NETWORK</span><b>ISOLATED</b></div>\n'
        f"{child_indent}<div className=\"status-row\" style={{{{ marginTop: 8 }}}}><span>BACKEND</span><b>{{healthy === null ? '...' : healthy ? 'ONLINE' : 'OFFLINE'}}</b></div>\n"
        f'{block_indent}</div>\n{aside_indent}</aside>'
    )

app, count = re.subn(
    r'(?m)^(\s*)<div className="lab-status">[\s\S]*?^\1</div>\n^(\s*)</aside>',
    replace_lab_status, app, count=1,
)
if count != 1:
    sys.exit("Could not safely simplify the sidebar status; no files changed.")

app = app.replace(
    '<Route path="/" element={<OverviewPage onNewExperiment={() => setModalOpen(true)} navigate={navigate} />} />',
    '<Route path="/" element={<HomePage onNewExperiment={() => setModalOpen(true)} navigate={navigate} />} />\n          <Route path="/activity" element={<AgentActivityPage />} />',
    1,
)
if '<Route path="/activity" element={<AgentActivityPage />} />' not in app:
    sys.exit("Could not add the activity route; no files changed.")

# Append styles once. Preserve all existing CSS.
marker = "/* AUTH-ARENA PHASE 2: SIMPLIFIED HOME + AGENT ACTIVITY */"
if marker not in css:
    home_css = (SOURCE / "phase2-home.css").read_text(encoding="utf-8")
    activity_css = (SOURCE / "phase2-agent-activity.css").read_text(encoding="utf-8")
    css = css.rstrip() + "\n\n" + marker + "\n" + home_css + "\n" + activity_css + "\n"

# Backups are made only after every structural guard has passed.
shutil.copy2(APP, APP.with_suffix(".tsx.phase2.bak"))
shutil.copy2(CSS, CSS.with_suffix(".css.phase2.bak"))
APP.write_text(app, encoding="utf-8")
CSS.write_text(css, encoding="utf-8")
print("Phase 2 frontend changes applied.")
print("Backups: frontend/src/App.tsx.phase2.bak and frontend/src/App.css.phase2.bak")
print("Next: cd frontend && npm ci && npm run build")
