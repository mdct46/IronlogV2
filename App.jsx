import { useState } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────
const DEFAULT_EXERCISES = [
  "Barbell Back Squat","Barbell Front Squat","Romanian Deadlift","Conventional Deadlift",
  "Sumo Deadlift","Leg Press","Walking Lunges","Bulgarian Split Squat",
  "Bench Press (Flat)","Bench Press (Incline)","Bench Press (Decline)","Dumbbell Fly",
  "Cable Crossover","Push-Up","Dip","Overhead Press","Arnold Press","Lateral Raise",
  "Front Raise","Face Pull","Barbell Row","Dumbbell Row","Cable Row","Pull-Up",
  "Lat Pulldown","Chest-Supported Row","Barbell Curl","Dumbbell Curl","Hammer Curl",
  "Preacher Curl","Tricep Pushdown","Skull Crusher","Close-Grip Bench","Overhead Tricep Extension",
  "Plank","Ab Wheel Rollout","Cable Crunch","Russian Twist","Hanging Leg Raise",
  "Hip Thrust","Good Morning","Glute Kickback","Calf Raise","Leg Curl","Leg Extension",
];

const PREBUILT_TEMPLATES = [
  { id:"upper-001", name:"Upper Body", exercises:[
    { name:"Bench Press (Flat)",  sets:[{reps:"12",weight:"90",warmup:true},{reps:"8",weight:"135",warmup:false},{reps:"8",weight:"135",warmup:false},{reps:"8",weight:"135",warmup:false}]},
    { name:"Barbell Row",         sets:[{reps:"12",weight:"75",warmup:true},{reps:"10",weight:"120",warmup:false},{reps:"10",weight:"120",warmup:false},{reps:"10",weight:"120",warmup:false}]},
    { name:"Overhead Press",      sets:[{reps:"15",weight:"45",warmup:true},{reps:"10",weight:"75",warmup:false},{reps:"10",weight:"75",warmup:false},{reps:"10",weight:"75",warmup:false}]},
    { name:"Barbell Curl",        sets:[{reps:"15",weight:"35",warmup:true},{reps:"12",weight:"55",warmup:false},{reps:"12",weight:"55",warmup:false},{reps:"12",weight:"55",warmup:false}]},
  ]},
  { id:"lower-001", name:"Lower Body", exercises:[
    { name:"Barbell Back Squat",  sets:[{reps:"10",weight:"110",warmup:true},{reps:"8",weight:"175",warmup:false},{reps:"8",weight:"175",warmup:false},{reps:"8",weight:"175",warmup:false}]},
    { name:"Romanian Deadlift",   sets:[{reps:"12",weight:"90",warmup:true},{reps:"10",weight:"145",warmup:false},{reps:"10",weight:"145",warmup:false},{reps:"10",weight:"145",warmup:false}]},
    { name:"Leg Press",           sets:[{reps:"15",weight:"175",warmup:true},{reps:"12",weight:"265",warmup:false},{reps:"12",weight:"265",warmup:false},{reps:"12",weight:"265",warmup:false}]},
    { name:"Leg Curl",            sets:[{reps:"15",weight:"45",warmup:true},{reps:"12",weight:"75",warmup:false},{reps:"12",weight:"75",warmup:false},{reps:"12",weight:"75",warmup:false}]},
  ]},
  { id:"push-001", name:"Push Day", exercises:[
    { name:"Bench Press (Incline)", sets:[{reps:"12",weight:"75",warmup:true},{reps:"8",weight:"120",warmup:false},{reps:"8",weight:"120",warmup:false},{reps:"8",weight:"120",warmup:false}]},
    { name:"Overhead Press",        sets:[{reps:"15",weight:"45",warmup:true},{reps:"10",weight:"75",warmup:false},{reps:"10",weight:"75",warmup:false},{reps:"10",weight:"75",warmup:false}]},
    { name:"Dip",                   sets:[{reps:"10",weight:"0",warmup:true},{reps:"10",weight:"25",warmup:false},{reps:"10",weight:"25",warmup:false},{reps:"10",weight:"25",warmup:false}]},
    { name:"Tricep Pushdown",       sets:[{reps:"15",weight:"35",warmup:true},{reps:"12",weight:"55",warmup:false},{reps:"12",weight:"55",warmup:false},{reps:"12",weight:"55",warmup:false}]},
  ]},
  { id:"pull-001", name:"Pull Day", exercises:[
    { name:"Conventional Deadlift", sets:[{reps:"8",weight:"135",warmup:true},{reps:"5",weight:"225",warmup:false},{reps:"5",weight:"225",warmup:false},{reps:"5",weight:"225",warmup:false}]},
    { name:"Pull-Up",               sets:[{reps:"8",weight:"0",warmup:true},{reps:"8",weight:"10",warmup:false},{reps:"8",weight:"10",warmup:false},{reps:"8",weight:"10",warmup:false}]},
    { name:"Cable Row",             sets:[{reps:"12",weight:"65",warmup:true},{reps:"10",weight:"110",warmup:false},{reps:"10",weight:"110",warmup:false},{reps:"10",weight:"110",warmup:false}]},
    { name:"Dumbbell Curl",         sets:[{reps:"15",weight:"15",warmup:true},{reps:"12",weight:"30",warmup:false},{reps:"12",weight:"30",warmup:false},{reps:"12",weight:"30",warmup:false}]},
  ]},
  { id:"glute-001", name:"Glute Day", exercises:[
    { name:"Hip Thrust",            sets:[{reps:"15",weight:"95",warmup:true},{reps:"10",weight:"185",warmup:false},{reps:"10",weight:"185",warmup:false},{reps:"10",weight:"185",warmup:false}]},
    { name:"Romanian Deadlift",     sets:[{reps:"12",weight:"90",warmup:true},{reps:"10",weight:"145",warmup:false},{reps:"10",weight:"145",warmup:false},{reps:"10",weight:"145",warmup:false}]},
    { name:"Bulgarian Split Squat", sets:[{reps:"12",weight:"20",warmup:true},{reps:"10",weight:"40",warmup:false},{reps:"10",weight:"40",warmup:false},{reps:"10",weight:"40",warmup:false}]},
    { name:"Glute Kickback",        sets:[{reps:"15",weight:"30",warmup:true},{reps:"12",weight:"50",warmup:false},{reps:"12",weight:"50",warmup:false},{reps:"12",weight:"50",warmup:false}]},
  ]},
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const calcVol = (sets) =>
  sets.filter(s=>!s.warmup).reduce((n,s)=>n+(Number(s.reps)||0)*(Number(s.weight)||0),0);
const scaleW = (w,pct) => { const n=Number(w); return n ? String(Math.round(n*(1+pct/100)*2)/2) : w; };
const scaleTemplate = (tmpl,pct) => ({
  ...tmpl, exercises: tmpl.exercises.map(ex=>({
    ...ex, sets: ex.sets.map(s=>({...s, weight: s.warmup ? s.weight : scaleW(s.weight,pct)}))
  }))
});
const newBlankSet = () => ({reps:"",weight:"",done:false,warmup:false});
const toDateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{
    --bg:#0a0a0c; --s1:#131318; --s2:#1a1a22; --s3:#22222c;
    --border:#28283a; --accent:#ff5e00; --accent2:#ff8c3a;
    --text:#f2f2f2; --muted:#777; --dim:#444;
    --danger:#e03e3e; --success:#2f9e5a; --inp:#0a0a0c;
    --tab-h:64px; --top-h:58px;
  }
  html,body{height:100%;overflow:hidden;}
  body{background:var(--bg);color:var(--text);font-family:'Barlow',sans-serif;}

  /* ── Layout shell ── */
  .shell{display:flex;flex-direction:column;height:100vh;max-width:480px;margin:0 auto;position:relative;}
  .topbar{height:var(--top-h);background:var(--s1);border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 18px;flex-shrink:0;gap:10px;}
  .topbar-logo{font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:900;letter-spacing:-1px;line-height:1;}
  .topbar-logo span{color:var(--accent);}
  .topbar-sub{font-size:10px;color:var(--muted);letter-spacing:3px;text-transform:uppercase;margin-top:2px;}
  .topbar-right{margin-left:auto;display:flex;align-items:center;gap:8px;}
  .page{flex:1;overflow-y:auto;padding:16px 16px 8px;}

  /* ── Bottom nav ── */
  .bottomnav{height:var(--tab-h);background:var(--s1);border-top:1px solid var(--border);display:grid;grid-template-columns:repeat(4,1fr);flex-shrink:0;}
  .bnav-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:transparent;border:none;cursor:pointer;color:var(--muted);transition:color .15s;padding:8px 0;position:relative;}
  .bnav-btn.active{color:var(--accent);}
  .bnav-btn:hover{color:var(--text);}
  .bnav-icon{font-size:22px;line-height:1;}
  .bnav-label{font-family:'Barlow Condensed',sans-serif;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;}
  .bnav-dot{position:absolute;top:8px;right:calc(50% - 16px);width:7px;height:7px;background:var(--accent);border-radius:50%;}

  /* ── Cards / UI ── */
  .card{background:var(--s2);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:12px;}
  .card-sm{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:12px;}
  .section-title{font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:var(--muted);margin-bottom:10px;}

  .btn{font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:10px 18px;border-radius:8px;cursor:pointer;border:none;transition:all .15s;display:inline-flex;align-items:center;justify-content:center;gap:6px;}
  .btn-accent{background:var(--accent);color:#fff;}
  .btn-accent:hover{background:var(--accent2);}
  .btn-ghost{background:transparent;border:1px solid var(--border);color:var(--muted);}
  .btn-ghost:hover{border-color:var(--accent);color:var(--text);}
  .btn-danger{background:transparent;border:1px solid var(--danger);color:var(--danger);}
  .btn-danger:hover{background:var(--danger);color:#fff;}
  .btn-success{background:var(--success);color:#fff;}
  .btn-success:hover{filter:brightness(1.1);}
  .btn-sm{padding:5px 12px;font-size:11px;border-radius:6px;}
  .btn-full{width:100%;}

  input,select,textarea{background:var(--inp);border:1px solid var(--border);color:var(--text);border-radius:8px;padding:10px 14px;font-family:'Barlow',sans-serif;font-size:14px;outline:none;transition:border-color .15s;width:100%;}
  input:focus,select:focus,textarea:focus{border-color:var(--accent);}
  input::placeholder{color:var(--dim);}

  /* ── Vol badge ── */
  .vol-pill{background:var(--accent);color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:12px;font-weight:700;letter-spacing:.5px;padding:3px 10px;border-radius:20px;}
  .pill-success{background:var(--success);}
  .pill-muted{background:var(--s3);color:var(--muted);}

  /* ── Template card ── */
  .tmpl-card{background:var(--s2);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:8px;cursor:pointer;transition:border-color .15s;}
  .tmpl-card:hover{border-color:var(--dim);}
  .tmpl-card.selected{border-color:var(--accent);}
  .tmpl-name{font-family:'Barlow Condensed',sans-serif;font-size:20px;font-weight:800;line-height:1;}
  .tmpl-meta{font-size:12px;color:var(--muted);margin-top:4px;}
  .tmpl-expand{background:var(--s3);border:1px solid var(--accent);border-top:none;border-radius:0 0 10px 10px;padding:14px 16px;margin-top:-2px;margin-bottom:8px;}

  /* ── Exercise grid ── */
  .ex-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:280px;overflow-y:auto;}
  .ex-chip{background:var(--s3);border:1px solid var(--border);border-radius:8px;padding:9px 12px;font-size:13px;cursor:pointer;transition:all .12s;display:flex;align-items:center;justify-content:space-between;}
  .ex-chip:hover{border-color:var(--accent);color:var(--accent);}
  .ex-chip.custom{border-left:3px solid var(--accent2);}

  /* ── Sets table ── */
  .sets-tbl{width:100%;border-collapse:collapse;}
  .sets-tbl th{font-family:'Barlow Condensed',sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);text-align:left;padding:4px 6px 8px;}
  .sets-tbl td{padding:3px 4px;}
  .sets-tbl input{padding:7px 6px;font-size:13px;text-align:center;border-radius:6px;}
  .set-num{width:28px;text-align:center;font-size:12px;color:var(--muted);font-weight:700;}
  .set-done-cell{width:32px;text-align:center;}
  .set-done-cell input[type=checkbox]{width:18px;height:18px;accent-color:var(--accent);cursor:pointer;}
  .set-row-done td{opacity:.4;}
  .set-row-warmup{background:rgba(255,94,0,.06);}

  /* ── Builder ex block ── */
  .builder-ex{background:var(--s3);border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:10px;}
  .builder-ex-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;}
  .builder-ex-name{font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700;}

  /* ── Session header ── */
  .session-hdr{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:16px;gap:10px;}
  .session-name{font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:900;line-height:1.1;}
  .progress-bar{background:var(--border);border-radius:4px;height:5px;margin-bottom:18px;overflow:hidden;}
  .progress-fill{background:linear-gradient(90deg,var(--accent),var(--accent2));height:100%;border-radius:4px;transition:width .3s ease;}

  /* ── Profile ── */
  .stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;}
  .stat-box{background:var(--s2);border:1px solid var(--border);border-radius:10px;padding:14px;text-align:center;}
  .stat-num{font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:900;color:var(--accent);line-height:1;}
  .stat-lbl{font-size:11px;color:var(--muted);letter-spacing:1.5px;text-transform:uppercase;margin-top:3px;}
  .hist-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border);cursor:pointer;}
  .hist-row:last-child{border-bottom:none;}
  .hist-row:hover .hist-name{color:var(--accent);}
  .hist-name{font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;transition:color .12s;}
  .hist-date{font-size:11px;color:var(--muted);margin-top:2px;}
  .hist-detail{background:var(--s3);border-radius:8px;padding:12px;margin-top:8px;}
  .hist-set-chip{background:var(--s2);border:1px solid var(--border);border-radius:4px;padding:2px 8px;font-size:11px;display:inline-block;margin:2px;}
  .hist-set-chip.wu{border-color:var(--accent2);color:var(--accent2);}

  /* ── Calendar ── */
  .cal-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}
  .cal-month-lbl{font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:800;letter-spacing:1px;text-transform:uppercase;}
  .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;}
  .cal-dayname{font-family:'Barlow Condensed',sans-serif;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);text-align:center;padding:4px 0;}
  .cal-cell{background:var(--s3);border:1px solid var(--border);border-radius:6px;min-height:56px;padding:4px;cursor:pointer;transition:border-color .12s;}
  .cal-cell:hover{border-color:var(--dim);}
  .cal-cell.today{border-color:var(--accent2);}
  .cal-cell.other{opacity:.3;}
  .cal-cell.has-sched{background:#1a120a;}
  .cal-cell.has-hist{background:#0a140a;}
  .cal-dnum{font-family:'Barlow Condensed',sans-serif;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:2px;}
  .cal-dnum.today-n{color:var(--accent2);}
  .cal-tag{font-size:9px;font-weight:700;padding:2px 4px;border-radius:3px;margin-bottom:1px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
  .cal-tag-sched{background:var(--accent);color:#fff;}
  .cal-tag-hist{background:var(--success);color:#fff;}

  /* ── Modals ── */
  .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:300;display:flex;align-items:flex-end;justify-content:center;padding:0;}
  .modal-sheet{background:var(--s1);border:1px solid var(--border);border-radius:18px 18px 0 0;padding:24px 20px 32px;width:100%;max-width:480px;max-height:92vh;overflow-y:auto;}
  .modal-handle{width:36px;height:4px;background:var(--border);border-radius:2px;margin:0 auto 18px;}
  .modal-title{font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:900;margin-bottom:4px;}
  .modal-sub{font-size:13px;color:var(--muted);margin-bottom:18px;}

  /* ── Post-workout ── */
  .pw-pct-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;}
  .pw-pct-btn{font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:1px;padding:8px 14px;border-radius:6px;cursor:pointer;border:1px solid var(--border);background:transparent;color:var(--muted);transition:all .15s;}
  .pw-pct-btn:hover{border-color:var(--accent);color:var(--text);}
  .pw-pct-btn.active{background:var(--accent);border-color:var(--accent);color:#fff;}
  .pw-ex{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:8px;}
  .pw-ex-name{font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;margin-bottom:8px;}
  .pw-row{display:grid;grid-template-columns:22px 1fr 1fr 1fr 48px;gap:4px;align-items:center;font-size:11px;margin-bottom:5px;}
  .pw-hdr{color:var(--muted);font-size:9px;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:6px;}
  .pw-cell{text-align:center;}
  .up{color:var(--success);font-weight:700;}
  .dn{color:var(--danger);font-weight:700;}
  .nu{color:var(--muted);}

  /* ── Scrollbar ── */
  ::-webkit-scrollbar{width:3px;}
  ::-webkit-scrollbar-thumb{background:var(--border);border-radius:2px;}
  ::-webkit-scrollbar-thumb:hover{background:var(--dim);}

  /* ── Misc ── */
  .divider{border:none;border-top:1px solid var(--border);margin:14px 0;}
  .row{display:flex;align-items:center;gap:8px;}
  .empty{text-align:center;padding:40px 20px;color:var(--muted);}
  .empty-icon{font-size:42px;margin-bottom:10px;}
`;

// ═══════════════════════════════════════════════════════════════════════════════
// App Root
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("workout");
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [templates, setTemplates] = useState(PREBUILT_TEMPLATES);
  const [session, setSession] = useState(null);
  const [builder, setBuilder] = useState(null);
  const [history, setHistory] = useState([]);
  const [schedule, setSchedule] = useState({});
  const [postModal, setPostModal] = useState(null);

  // ── Template ops ────────────────────────────────────────────────────────────
  const saveTemplate = (t) => {
    setTemplates(p => { const i=p.findIndex(x=>x.id===t.id); if(i>=0){const n=[...p];n[i]=t;return n;} return [...p,t]; });
    setBuilder(null);
  };
  const deleteTemplate = (id) => setTemplates(p=>p.filter(t=>t.id!==id));

  const startWorkout = (tmpl, pct=0) => {
    const prev = history.filter(h=>h.templateId===tmpl.id).sort((a,b)=>b.completedAt-a.completedAt)[0]||null;
    const scaled = pct!==0 ? scaleTemplate(tmpl,pct) : tmpl;
    setSession({
      ...scaled, sessionId:Date.now(),
      startedAt: new Date().toLocaleTimeString(),
      previousWorkout: prev,
      chosenPct: pct,
      exercises: scaled.exercises.map(ex=>({...ex, sets:ex.sets.map(s=>({...s,done:false}))})),
    });
    setTab("active");
  };

  // ── Session ops ─────────────────────────────────────────────────────────────
  const sessUpdate = (exI,sI,field,val) =>
    setSession(p=>({...p,exercises:p.exercises.map((ex,i)=>i!==exI?ex:{...ex,sets:ex.sets.map((s,j)=>j!==sI?s:{...s,[field]:val})})}));
  const sessAddSet = (exI) =>
    setSession(p=>({...p,exercises:p.exercises.map((ex,i)=>i!==exI?ex:{...ex,sets:[...ex.sets,newBlankSet()]})}));
  const sessRemSet = (exI,sI) =>
    setSession(p=>({...p,exercises:p.exercises.map((ex,i)=>i!==exI?ex:{...ex,sets:ex.sets.filter((_,j)=>j!==sI)})}));
  const sessAddEx = (name) =>
    setSession(p=>({...p,exercises:[...p.exercises,{name,sets:[newBlankSet(),newBlankSet(),newBlankSet()]}]}));
  const sessRemEx = (exI) =>
    setSession(p=>({...p,exercises:p.exercises.filter((_,i)=>i!==exI)}));

  const finishWorkout = () => {
    if (!session) return;
    const rec = {
      id:Date.now(), templateId:session.id, templateName:session.name,
      completedAt:Date.now(),
      exercises:session.exercises.map(ex=>({name:ex.name,sets:ex.sets.map(s=>({reps:s.reps,weight:s.weight,warmup:s.warmup,done:s.done}))})),
    };
    setHistory(p=>[rec,...p]);
    if (templates.find(t=>t.id===session.id)) setPostModal({rec,session});
    setSession(null);
    setTab("profile");
  };

  const cancelWorkout = () => { setSession(null); setTab("workout"); };

  const applyTemplateUpdate = (updatedExercises) => {
    if (!postModal) return;
    setTemplates(p=>p.map(t=>t.id!==postModal.session.id?t:{...t,exercises:updatedExercises}));
    setPostModal(null);
  };

  // ── Schedule ────────────────────────────────────────────────────────────────
  const scheduleWorkout = (dk,tid) => {
    if (!tid) setSchedule(p=>{const n={...p};delete n[dk];return n;});
    else setSchedule(p=>({...p,[dk]:tid}));
  };

  const sessVol = session ? session.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0) : 0;

  const TABS = [
    { id:"profile",   icon:"👤", label:"Profile"   },
    { id:"templates", icon:"📋", label:"Templates"  },
    { id:"workout",   icon:"▶",  label:"Workout"    },
    { id:"exercises", icon:"💪", label:"Exercises"  },
  ];

  // Topbar title per tab
  const topTitle = {
    profile:   { title:"IRON", accent:"LOG", sub:"Your Profile" },
    templates: { title:"IRON", accent:"LOG", sub:"Templates" },
    workout:   { title:"IRON", accent:"LOG", sub:"Start Workout" },
    exercises: { title:"IRON", accent:"LOG", sub:"Exercise Library" },
    active:    { title:"IRON", accent:"LOG", sub:"Active Session" },
  }[tab] || { title:"IRON", accent:"LOG", sub:"" };

  return (
    <>
      <style>{css}</style>
      <div className="shell">
        {/* Top bar */}
        <div className="topbar">
          <div>
            <div className="topbar-logo">{topTitle.title}<span>{topTitle.accent}</span></div>
            <div style={{fontSize:10,color:"var(--muted)",letterSpacing:"3px",textTransform:"uppercase",marginTop:1}}>{topTitle.sub}</div>
          </div>
          {tab==="active" && session && (
            <div className="topbar-right">
              <span className="vol-pill">{sessVol.toLocaleString()} lbs</span>
              <button className="btn btn-ghost btn-sm" onClick={()=>{if(confirm("Cancel workout? Progress lost.")) cancelWorkout();}}>Cancel</button>
              <button className="btn btn-success btn-sm" onClick={finishWorkout}>✓ Finish</button>
            </div>
          )}
          {tab==="templates" && (
            <div className="topbar-right">
              <button className="btn btn-accent btn-sm" onClick={()=>setBuilder({id:Date.now(),name:"",exercises:[]})}>+ New</button>
            </div>
          )}
        </div>

        {/* Page content */}
        <div className="page">
          {tab==="profile"   && <ProfilePage history={history} schedule={schedule} templates={templates} onSchedule={scheduleWorkout} onStart={startWorkout} onDeleteHistory={id=>setHistory(p=>p.filter(h=>h.id!==id))} />}
          {tab==="templates" && <TemplatesPage templates={templates} history={history} onStart={startWorkout} onEdit={t=>{setBuilder({...t});}} onDelete={deleteTemplate} />}
          {tab==="workout"   && <WorkoutPage templates={templates} history={history} onStart={startWorkout} />}
          {tab==="exercises" && <ExercisesPage exercises={exercises} onChange={setExercises} />}
          {tab==="active"    && <ActivePage session={session} history={history} exercises={exercises} onUpdateSet={sessUpdate} onAddSet={sessAddSet} onRemoveSet={sessRemSet} onAddEx={sessAddEx} onRemoveEx={sessRemEx} />}
        </div>

        {/* Bottom nav — hidden during active session */}
        {tab !== "active" && (
          <div className="bottomnav">
            {TABS.map(t=>(
              <button key={t.id} className={`bnav-btn ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)}>
                {t.id==="workout" && session && <span className="bnav-dot"/>}
                <span className="bnav-icon">{t.icon}</span>
                <span className="bnav-label">{t.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Builder sheet */}
        {builder && <BuilderSheet builder={builder} exercises={exercises} onChange={setBuilder} onSave={saveTemplate} onClose={()=>setBuilder(null)} />}

        {/* Post-workout sheet */}
        {postModal && (
          <PostWorkoutSheet
            rec={postModal.rec}
            session={postModal.session}
            chosenPct={postModal.session.chosenPct || 0}
            template={templates.find(t=>t.id===postModal.session.id)}
            onUpdate={applyTemplateUpdate}
            onDismiss={()=>setPostModal(null)}
          />
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Profile Page
// ═══════════════════════════════════════════════════════════════════════════════
function ProfilePage({ history, schedule, templates, onSchedule, onStart, onDeleteHistory }) {
  const [expanded, setExpanded] = useState(null);
  const [calDate, setCalDate] = useState(new Date());
  const [dayModal, setDayModal] = useState(null);

  const today = new Date();
  const todayKey = toDateKey(today);
  const totalVol = history.reduce((s,h)=>s+h.exercises.reduce((a,ex)=>a+calcVol(ex.sets),0),0);
  const thisWeek = history.filter(h=>{ const d=new Date(h.completedAt); return (today-d)<7*864e5; }).length;

  // Calendar
  const y=calDate.getFullYear(), m=calDate.getMonth();
  const firstDay = new Date(y,m,1).getDay();
  const dim = new Date(y,m+1,0).getDate();
  const dipm = new Date(y,m,0).getDate();
  const cells=[];
  for(let i=firstDay-1;i>=0;i--) cells.push({day:dipm-i,mine:false,date:new Date(y,m-1,dipm-i)});
  for(let d=1;d<=dim;d++) cells.push({day:d,mine:true,date:new Date(y,m,d)});
  while(cells.length<35) cells.push({day:cells.length-firstDay-dim+1,mine:false,date:new Date(y,m+1,cells.length-firstDay-dim+1)});

  const histByDay = {};
  history.forEach(h=>{ const k=toDateKey(new Date(h.completedAt)); if(!histByDay[k])histByDay[k]=[]; histByDay[k].push(h); });

  return (
    <div>
      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-box"><div className="stat-num">{history.length}</div><div className="stat-lbl">Workouts</div></div>
        <div className="stat-box"><div className="stat-num">{thisWeek}</div><div className="stat-lbl">This Week</div></div>
        <div className="stat-box" style={{gridColumn:"span 2"}}><div className="stat-num">{(totalVol/1000).toFixed(1)}k</div><div className="stat-lbl">Total lbs Lifted</div></div>
      </div>

      {/* Mini calendar */}
      <div className="card">
        <div className="cal-nav">
          <button className="btn btn-ghost btn-sm" onClick={()=>setCalDate(new Date(y,m-1,1))}>‹</button>
          <span className="cal-month-lbl">{calDate.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</span>
          <button className="btn btn-ghost btn-sm" onClick={()=>setCalDate(new Date(y,m+1,1))}>›</button>
        </div>
        <div className="cal-grid">
          {["S","M","T","W","T","F","S"].map((d,i)=><div key={i} className="cal-dayname">{d}</div>)}
          {cells.map((c,i)=>{
            const dk=toDateKey(c.date);
            const sched=schedule[dk];
            const hist=histByDay[dk];
            const tmpl=sched?templates.find(t=>t.id===sched):null;
            return (
              <div key={i} className={`cal-cell ${c.mine?"":"other"} ${dk===todayKey?"today":""} ${sched?"has-sched":""} ${hist?"has-hist":""}`}
                onClick={()=>c.mine&&setDayModal({dk,label:c.date.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})})}>
                <div className={`cal-dnum ${dk===todayKey?"today-n":""}`}>{c.day}</div>
                {sched&&tmpl&&<div className="cal-tag cal-tag-sched">{tmpl.name}</div>}
                {hist&&hist.map((h,j)=><div key={j} className="cal-tag cal-tag-hist">✓{h.templateName}</div>)}
              </div>
            );
          })}
        </div>
      </div>

      {/* History */}
      <div className="section-title">Recent Workouts</div>
      {history.length===0
        ? <div className="empty"><div className="empty-icon">📋</div><p>No workouts yet. Hit Start Workout!</p></div>
        : <div className="card" style={{padding:"0 16px"}}>
            {history.slice(0,20).map(h=>{
              const vol = h.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0);
              const isOpen = expanded===h.id;
              return (
                <div key={h.id}>
                  <div className="hist-row" onClick={()=>setExpanded(isOpen?null:h.id)}>
                    <div>
                      <div className="hist-name">{h.templateName}</div>
                      <div className="hist-date">{new Date(h.completedAt).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      {vol>0&&<span className="vol-pill">{vol.toLocaleString()}</span>}
                      <span style={{color:"var(--dim)",fontSize:14}}>{isOpen?"▲":"▼"}</span>
                    </div>
                  </div>
                  {isOpen&&(
                    <div className="hist-detail" style={{marginBottom:12}}>
                      {h.exercises.map((ex,i)=>(
                        <div key={i} style={{marginBottom:8}}>
                          <div style={{fontFamily:"Barlow Condensed",fontSize:13,fontWeight:700,marginBottom:4}}>{ex.name}</div>
                          <div>{ex.sets.map((s,j)=>(
                            <span key={j} className={`hist-set-chip ${s.warmup?"wu":""}`}>
                              {s.warmup?"W":j-ex.sets.filter((st,k)=>k<j&&st.warmup).length+1}: {s.reps||"—"}×{s.weight||"—"}lb
                            </span>
                          ))}</div>
                        </div>
                      ))}
                      <div style={{marginTop:10,textAlign:"right"}}>
                        <button className="btn btn-danger btn-sm" onClick={()=>{if(confirm("Delete?"))onDeleteHistory(h.id);}}>Delete</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
      }

      {/* Day modal */}
      {dayModal&&(
        <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setDayModal(null)}>
          <div className="modal-sheet">
            <div className="modal-handle"/>
            <div className="modal-title">{dayModal.label}</div>
            {histByDay[dayModal.dk]&&(
              <div style={{marginBottom:14}}>
                <div className="section-title" style={{color:"var(--success)"}}>✓ Completed</div>
                {histByDay[dayModal.dk].map((h,i)=>(
                  <div key={i} style={{background:"rgba(47,158,90,.1)",border:"1px solid var(--success)",borderRadius:6,padding:"8px 12px",marginBottom:6,fontSize:13}}>
                    {h.templateName} · {h.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0).toLocaleString()} lbs
                  </div>
                ))}
              </div>
            )}
            <div className="section-title">Schedule Workout</div>
            <select value={schedule[dayModal.dk]||""} onChange={e=>onSchedule(dayModal.dk,e.target.value)} style={{marginBottom:12}}>
              <option value="">— No workout —</option>
              {templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {schedule[dayModal.dk]&&templates.find(t=>t.id===schedule[dayModal.dk])&&(
              <button className="btn btn-accent btn-full" style={{marginBottom:10}} onClick={()=>{onStart(templates.find(t=>t.id===schedule[dayModal.dk]),0);setDayModal(null);}}>▶ Start Now</button>
            )}
            <button className="btn btn-ghost btn-full" onClick={()=>setDayModal(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Templates Page
// ═══════════════════════════════════════════════════════════════════════════════
function TemplatesPage({ templates, history, onStart, onEdit, onDelete }) {
  const [selected, setSelected] = useState(null);
  const [customPct, setCustomPct] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const sel = templates.find(t=>t.id===selected);

  const pick = (id) => { setSelected(id===selected?null:id); setShowCustom(false); setCustomPct(""); };

  const lastSession = sel ? history.filter(h=>h.templateId===sel.id).sort((a,b)=>b.completedAt-a.completedAt)[0] : null;
  const baseVol = sel ? sel.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0) : 0;
  const lastVol = lastSession ? lastSession.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0) : 0;

  return (
    <div>
      {templates.length===0
        ? <div className="empty"><div className="empty-icon">📋</div><p>No templates yet. Tap + New above.</p></div>
        : templates.map(t=>{
            const vol=t.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0);
            const last=history.filter(h=>h.templateId===t.id).sort((a,b)=>b.completedAt-a.completedAt)[0];
            const isSel=selected===t.id;
            return (
              <div key={t.id}>
                <div className={`tmpl-card ${isSel?"selected":""}`} onClick={()=>pick(t.id)}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div className="tmpl-name">{t.name}</div>
                      <div className="tmpl-meta">{t.exercises.length} exercises · {t.exercises.map(e=>e.name).slice(0,2).join(", ")}{t.exercises.length>2?"…":""}</div>
                      {last&&<div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>Last: {new Date(last.completedAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</div>}
                    </div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                      {vol>0&&<span className="vol-pill">{vol.toLocaleString()} lbs</span>}
                      <div style={{display:"flex",gap:6}} onClick={e=>e.stopPropagation()}>
                        <button className="btn btn-ghost btn-sm" onClick={()=>onEdit(t)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>{if(confirm("Delete template?"))onDelete(t.id);}}>✕</button>
                      </div>
                    </div>
                  </div>
                </div>

                {isSel&&(
                  <div className="tmpl-expand">
                    {/* Last session info */}
                    {lastSession&&(
                      <div style={{marginBottom:12,padding:"10px 12px",background:"var(--s2)",borderRadius:8,border:"1px solid var(--border)"}}>
                        <div style={{fontSize:10,color:"var(--muted)",letterSpacing:2,textTransform:"uppercase",marginBottom:6}}>Last Session · {new Date(lastSession.completedAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</div>
                        {lastSession.exercises.map((ex,i)=>(
                          <div key={i} style={{fontSize:12,color:"var(--muted)",marginBottom:2}}>
                            <span style={{color:"var(--text)",fontWeight:600}}>{ex.name}</span>
                            {" — "}{ex.sets.filter(s=>!s.warmup).map(s=>`${s.reps}×${s.weight}lb`).join(", ")}
                          </div>
                        ))}
                        {lastVol>0&&<div style={{marginTop:8,fontSize:12}}><span style={{color:"var(--muted)"}}>Volume: </span><span style={{fontWeight:700,color:"var(--accent2)"}}>{lastVol.toLocaleString()} lbs</span></div>}
                      </div>
                    )}

                    <div style={{fontSize:10,color:"var(--muted)",letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>⚡ Increase Volume</div>
                    <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap"}}>
                      <button className="btn btn-accent" style={{flex:1}} onClick={()=>onStart(sel,0)}>
                        <div><div style={{fontSize:12}}>▶ Start</div><div style={{fontSize:9,opacity:.7}}>same weights</div></div>
                      </button>
                      <button className="btn btn-ghost" style={{flex:1}} onClick={()=>onStart(sel,2.5)}>
                        <div><div style={{fontSize:14,fontWeight:800,color:"var(--accent)"}}>+2.5%</div>{baseVol>0&&<div style={{fontSize:9,opacity:.7}}>{(baseVol*1.025).toFixed(0)} lbs</div>}</div>
                      </button>
                      <button className="btn btn-ghost" style={{flex:1}} onClick={()=>onStart(sel,5)}>
                        <div><div style={{fontSize:14,fontWeight:800,color:"var(--accent)"}}>+5%</div>{baseVol>0&&<div style={{fontSize:9,opacity:.7}}>{(baseVol*1.05).toFixed(0)} lbs</div>}</div>
                      </button>
                    </div>
                    <button className="btn btn-ghost btn-full" style={{fontSize:12}} onClick={()=>setShowCustom(v=>!v)}>
                      {showCustom?"▲ Hide":"Custom %"}
                    </button>
                    {showCustom&&(
                      <div style={{display:"flex",gap:8,alignItems:"center",marginTop:8}}>
                        <div style={{position:"relative",flex:1}}>
                          <input type="number" placeholder="e.g. 7.5" value={customPct} onChange={e=>setCustomPct(e.target.value)} autoFocus style={{paddingRight:28}}/>
                          <span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",color:"var(--muted)",pointerEvents:"none"}}>%</span>
                        </div>
                        {customPct&&!isNaN(parseFloat(customPct))&&baseVol>0&&(
                          <span style={{fontSize:11,color:"var(--accent2)",whiteSpace:"nowrap"}}>→ {(baseVol*(1+parseFloat(customPct)/100)).toFixed(0)} lbs</span>
                        )}
                        <button className="btn btn-accent" onClick={()=>onStart(sel,parseFloat(customPct)||0)} disabled={!customPct||isNaN(parseFloat(customPct))}>▶</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Workout Page (Quick-start hub)
// ═══════════════════════════════════════════════════════════════════════════════
function WorkoutPage({ templates, history, onStart }) {
  const today = new Date();
  const dayName = today.toLocaleDateString("en-US",{weekday:"long"});
  const dateStr = today.toLocaleDateString("en-US",{month:"long",day:"numeric"});
  const lastWorkout = history[0];
  const streak = (() => {
    let s=0,d=new Date();
    d.setHours(0,0,0,0);
    const days=new Set(history.map(h=>toDateKey(new Date(h.completedAt))));
    while(days.has(toDateKey(d))){s++;d.setDate(d.getDate()-1);}
    return s;
  })();

  return (
    <div>
      {/* Hero */}
      <div style={{background:"linear-gradient(135deg,#1a0f00,var(--s2))",border:"1px solid var(--border)",borderRadius:12,padding:"20px 18px",marginBottom:16}}>
        <div style={{fontSize:12,color:"var(--muted)",letterSpacing:2,textTransform:"uppercase"}}>{dayName}</div>
        <div style={{fontFamily:"Barlow Condensed",fontSize:28,fontWeight:900,marginTop:2,marginBottom:4}}>{dateStr}</div>
        {streak>0&&<div style={{fontSize:13,color:"var(--accent2)"}}>🔥 {streak}-day streak</div>}
        {lastWorkout&&<div style={{fontSize:12,color:"var(--muted)",marginTop:4}}>Last: {lastWorkout.templateName} · {new Date(lastWorkout.completedAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</div>}
      </div>

      <div className="section-title">Choose a Workout</div>
      {templates.map(t=>{
        const vol=t.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0);
        const last=history.filter(h=>h.templateId===t.id).sort((a,b)=>b.completedAt-a.completedAt)[0];
        const lastVol=last?last.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0):0;
        const volDelta=lastVol>0&&vol>0?((vol-lastVol)/lastVol*100):null;
        return (
          <div key={t.id} className="tmpl-card" style={{display:"flex",alignItems:"center",justifyContent:"space-between"}} onClick={()=>onStart(t,0)}>
            <div>
              <div className="tmpl-name">{t.name}</div>
              <div className="tmpl-meta">{t.exercises.map(e=>e.name).slice(0,3).join(" · ")}{t.exercises.length>3?"…":""}</div>
              {last&&<div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>Last: {new Date(last.completedAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}{volDelta!==null&&<span style={{marginLeft:6,color:volDelta>=0?"var(--success)":"var(--danger)",fontWeight:700}}>{volDelta>=0?"↑":"↓"}{Math.abs(volDelta).toFixed(1)}%</span>}</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
              {vol>0&&<span className="vol-pill">{vol.toLocaleString()}</span>}
              <span style={{color:"var(--accent)",fontSize:22,fontWeight:900}}>▶</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Exercises Page
// ═══════════════════════════════════════════════════════════════════════════════
function ExercisesPage({ exercises, onChange }) {
  const [search, setSearch] = useState("");
  const [newEx, setNewEx] = useState("");
  const [msg, setMsg] = useState("");
  const custom = exercises.filter(e=>!DEFAULT_EXERCISES.includes(e));
  const filtered = exercises.filter(e=>e.toLowerCase().includes(search.toLowerCase()));
  const addEx = () => {
    const t=newEx.trim();
    if(!t||exercises.some(e=>e.toLowerCase()===t.toLowerCase())){setMsg("Exists or invalid.");return;}
    onChange(p=>[...p,t]);
    setNewEx(""); setMsg("Added!"); setTimeout(()=>setMsg(""),2000);
  };
  const delEx = (name) => onChange(p=>p.filter(e=>e!==name));
  return (
    <div>
      <div className="card">
        <div className="row" style={{marginBottom:12}}>
          <input placeholder="Add custom exercise…" value={newEx} onChange={e=>setNewEx(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addEx()} style={{flex:1}}/>
          <button className="btn btn-accent" onClick={addEx}>+ Add</button>
        </div>
        {msg&&<div style={{fontSize:13,color:"var(--accent2)",marginBottom:8}}>{msg}</div>}
        <input placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{marginBottom:10}}/>
        <div style={{fontSize:11,color:"var(--muted)",marginBottom:8}}>{filtered.length} exercises{custom.length>0&&` · ${custom.length} custom`}</div>
        <div className="ex-grid">
          {filtered.map(name=>{
            const isCustom=!DEFAULT_EXERCISES.includes(name);
            return (
              <div key={name} className={`ex-chip ${isCustom?"custom":""}`}>
                <span style={{fontSize:12}}>{name}</span>
                {isCustom&&<span style={{color:"var(--danger)",cursor:"pointer",fontSize:16}} onClick={()=>delEx(name)}>×</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Active Session Page
// ═══════════════════════════════════════════════════════════════════════════════
function ActivePage({ session, history, exercises, onUpdateSet, onAddSet, onRemoveSet, onAddEx, onRemoveEx }) {
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");

  if (!session) return <div className="empty"><div className="empty-icon">🏋️</div><p>No active session.</p></div>;

  const done = session.exercises.reduce((s,ex)=>s+ex.sets.filter(st=>st.done).length,0);
  const total = session.exercises.reduce((s,ex)=>s+ex.sets.length,0);
  const getPrev = (name) => session.previousWorkout?.exercises.find(ex=>ex.name===name)||null;
  const setDelta = (cur,prev) => {
    const c=Number(cur.weight),p=Number(prev?.weight);
    if(!c||!p) return null;
    return ((c-p)/p)*100;
  };
  const availEx = exercises.filter(e=>!session.exercises.find(ex=>ex.name===e)&&e.toLowerCase().includes(pickerSearch.toLowerCase()));

  return (
    <div style={{paddingBottom:16}}>
      <div className="session-hdr">
        <div>
          <div className="session-name">{session.name}</div>
          <div style={{fontSize:12,color:"var(--muted)",marginTop:3}}>
            {session.startedAt} · {done}/{total} sets
            {session.previousWorkout&&<span style={{marginLeft:8,color:"var(--accent2)"}}>· prev {new Date(session.previousWorkout.completedAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</span>}
          </div>
        </div>
      </div>

      <div className="progress-bar"><div className="progress-fill" style={{width:`${total>0?(done/total)*100:0}%`}}/></div>

      {/* Add exercise */}
      <button className="btn btn-ghost btn-full" style={{marginBottom:14}} onClick={()=>setShowPicker(v=>!v)}>
        {showPicker?"▲ Close":"+ Add Exercise"}
      </button>
      {showPicker&&(
        <div className="card" style={{marginBottom:14}}>
          <input placeholder="Search…" value={pickerSearch} onChange={e=>setPickerSearch(e.target.value)} style={{marginBottom:10}} autoFocus/>
          <div className="ex-grid">
            {availEx.slice(0,30).map(name=>(
              <div key={name} className="ex-chip" onClick={()=>{onAddEx(name);setShowPicker(false);setPickerSearch("");}}>
                <span style={{fontSize:12}}>{name}</span>
                <span style={{color:"var(--accent)",fontSize:16}}>+</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {session.exercises.map((ex,exI)=>{
        const prevEx=getPrev(ex.name);
        const currVol=calcVol(ex.sets);
        const prevVol=prevEx?calcVol(prevEx.sets):0;
        const volDelta=prevVol>0?((currVol-prevVol)/prevVol)*100:null;
        return (
          <div key={exI} className="card" style={{marginBottom:12}}>
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:10}}>
              <div>
                <div style={{fontFamily:"Barlow Condensed",fontSize:17,fontWeight:800}}>{ex.name}</div>
                {currVol>0&&<div style={{fontSize:11,color:"var(--accent2)",marginTop:1}}>
                  {currVol.toLocaleString()} lbs
                  {volDelta!==null&&<span style={{marginLeft:6,color:volDelta>=0?"var(--success)":"var(--danger)",fontWeight:700}}>{volDelta>=0?"↑":"↓"}{Math.abs(volDelta).toFixed(1)}%</span>}
                </div>}
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <span style={{fontSize:11,color:"var(--muted)"}}>{ex.sets.filter(s=>s.done).length}/{ex.sets.length}</span>
                <button className="btn btn-danger btn-sm" onClick={()=>onRemoveEx(exI)}>✕</button>
              </div>
            </div>

            <table className="sets-tbl">
              <thead>
                <tr>
                  <th style={{width:28}}></th>
                  <th>Reps</th>
                  <th>Weight (lbs)</th>
                  {prevEx&&<th style={{fontSize:9}}>Prev</th>}
                  {prevEx&&<th style={{fontSize:9}}>Δ</th>}
                  <th style={{width:32}}></th>
                  <th style={{width:24}}></th>
                </tr>
              </thead>
              <tbody>
                {ex.sets.map((s,sI)=>{
                  const prevSet=prevEx?.sets[sI];
                  const delta=prevSet?setDelta(s,prevSet):null;
                  return (
                    <tr key={sI} className={`${s.done?"set-row-done":""} ${s.warmup&&!s.done?"set-row-warmup":""}`}>
                      <td className="set-num">
                        {s.done?<span style={{color:"var(--success)"}}>✓</span>
                          :s.warmup?<span style={{color:"var(--accent2)"}}>W</span>
                          :sI-ex.sets.filter((st,k)=>k<sI&&st.warmup).length+1}
                      </td>
                      <td><input type="number" min={0} placeholder="—" value={s.reps} onChange={e=>onUpdateSet(exI,sI,"reps",e.target.value)} style={{textAlign:"center"}}/></td>
                      <td><input type="number" min={0} step={1} placeholder="—" value={s.weight} onChange={e=>onUpdateSet(exI,sI,"weight",e.target.value)} style={{textAlign:"center"}}/></td>
                      {prevEx&&<td style={{textAlign:"center",fontSize:11,color:"var(--muted)"}}>{prevSet?.weight?`${prevSet.weight}lb`:"—"}</td>}
                      {prevEx&&<td style={{textAlign:"center",fontSize:11}}>
                        {delta!==null?<span style={{color:delta>=0?"var(--success)":"var(--danger)",fontWeight:700}}>{delta>=0?"+":""}{delta.toFixed(1)}%</span>:<span style={{color:"var(--muted)"}}>—</span>}
                      </td>}
                      <td className="set-done-cell"><input type="checkbox" checked={s.done} onChange={e=>onUpdateSet(exI,sI,"done",e.target.checked)}/></td>
                      <td>{ex.sets.length>1&&<button style={{background:"none",border:"none",color:"var(--danger)",fontSize:16,cursor:"pointer"}} onClick={()=>onRemoveSet(exI,sI)}>×</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <button className="btn btn-ghost btn-sm" style={{marginTop:8}} onClick={()=>onAddSet(exI)}>+ Set</button>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Builder Sheet (bottom sheet modal)
// ═══════════════════════════════════════════════════════════════════════════════
function BuilderSheet({ builder, exercises, onChange, onSave, onClose }) {
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const update = (patch) => onChange(p=>({...p,...patch}));
  const addEx = (name) => { update({exercises:[...builder.exercises,{name,sets:[newBlankSet(),newBlankSet(),newBlankSet()]}]}); setShowPicker(false); setSearch(""); };
  const remEx = (i) => update({exercises:builder.exercises.filter((_,j)=>j!==i)});
  const updSet = (eI,sI,f,v) => update({exercises:builder.exercises.map((ex,i)=>i!==eI?ex:{...ex,sets:ex.sets.map((s,j)=>j!==sI?s:{...s,[f]:v})})});
  const addSet = (eI) => update({exercises:builder.exercises.map((ex,i)=>i!==eI?ex:{...ex,sets:[...ex.sets,newBlankSet()]})});
  const remSet = (eI,sI) => update({exercises:builder.exercises.map((ex,i)=>i!==eI?ex:{...ex,sets:ex.sets.filter((_,j)=>j!==sI)})});
  const avail = exercises.filter(e=>e.toLowerCase().includes(search.toLowerCase())&&!builder.exercises.find(ex=>ex.name===e));
  const vol = builder.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0);

  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal-sheet">
        <div className="modal-handle"/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <div className="modal-title" style={{marginBottom:0}}>
            {builder.id&&typeof builder.id==="string"?"Edit":"New"} Template
          </div>
          {vol>0&&<span className="vol-pill">{vol.toLocaleString()} lbs</span>}
        </div>

        <input placeholder="Template name…" value={builder.name} onChange={e=>update({name:e.target.value})} style={{marginBottom:12,fontFamily:"Barlow Condensed",fontSize:20,fontWeight:800}}/>

        <button className="btn btn-ghost btn-full" style={{marginBottom:12}} onClick={()=>setShowPicker(v=>!v)}>
          {showPicker?"▲ Close Picker":"+ Add Exercise"}
        </button>
        {showPicker&&(
          <div style={{marginBottom:12}}>
            <input placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{marginBottom:8}} autoFocus/>
            <div className="ex-grid">
              {avail.slice(0,30).map(name=>(
                <div key={name} className="ex-chip" onClick={()=>addEx(name)}>
                  <span style={{fontSize:12}}>{name}</span>
                  <span style={{color:"var(--accent)",fontSize:16}}>+</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {builder.exercises.map((ex,eI)=>(
          <div key={eI} className="builder-ex">
            <div className="builder-ex-hdr">
              <div className="builder-ex-name">{ex.name}</div>
              <button className="btn btn-danger btn-sm" onClick={()=>remEx(eI)}>Remove</button>
            </div>
            <table className="sets-tbl">
              <thead><tr><th></th><th>Reps</th><th>Wt (lbs)</th><th style={{width:50}}>Warmup</th><th></th></tr></thead>
              <tbody>
                {ex.sets.map((s,sI)=>(
                  <tr key={sI} className={s.warmup?"set-row-warmup":""}>
                    <td className="set-num">{s.warmup?"W":sI-ex.sets.filter((st,k)=>k<sI&&st.warmup).length+1}</td>
                    <td><input type="number" min={0} placeholder="—" value={s.reps} onChange={e=>updSet(eI,sI,"reps",e.target.value)} style={{textAlign:"center"}}/></td>
                    <td><input type="number" min={0} step={1} placeholder="—" value={s.weight} onChange={e=>updSet(eI,sI,"weight",e.target.value)} style={{textAlign:"center"}}/></td>
                    <td style={{textAlign:"center"}}><input type="checkbox" checked={s.warmup||false} onChange={e=>updSet(eI,sI,"warmup",e.target.checked)} style={{width:16,height:16,cursor:"pointer",accentColor:"var(--accent2)"}}/></td>
                    <td>{ex.sets.length>1&&<button style={{background:"none",border:"none",color:"var(--danger)",fontSize:16,cursor:"pointer"}} onClick={()=>remSet(eI,sI)}>×</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="btn btn-ghost btn-sm" style={{marginTop:8}} onClick={()=>addSet(eI)}>+ Set</button>
          </div>
        ))}

        <hr className="divider"/>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-accent" style={{flex:2}} onClick={()=>onSave(builder)} disabled={!builder.name.trim()}>💾 Save</button>
          <button className="btn btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button>
        </div>
        {!builder.name.trim()&&<div style={{fontSize:11,color:"var(--danger)",marginTop:6,textAlign:"center"}}>Add a name to save</div>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Post-Workout Sheet — auto-applies the pct chosen before the session
// ═══════════════════════════════════════════════════════════════════════════════
function PostWorkoutSheet({ rec, session, chosenPct, template, onUpdate, onDismiss }) {
  // Build the new template weights: session weights + chosenPct applied to working sets
  const applyScale = (w) => { const n=Number(w); return n ? String(Math.round(n*(1+chosenPct/100)*2)/2) : w; };
  const preview = session.exercises.map(ex=>({
    ...ex, sets: ex.sets.map(s=>({
      ...s,
      weight: (!s.warmup && chosenPct!==0) ? applyScale(s.weight) : s.weight
    }))
  }));

  const sessVol  = rec.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0);
  const tmplVol  = template ? template.exercises.reduce((s,ex)=>s+calcVol(ex.sets),0) : 0;
  const newVol   = preview.reduce((s,ex)=>s+calcVol(ex.sets),0);
  const delta    = tmplVol>0 ? ((newVol-tmplVol)/tmplVol*100) : null;
  const vsOld    = tmplVol>0 ? ((sessVol-tmplVol)/tmplVol*100) : null;

  const handleConfirm = () => {
    onUpdate(preview.map(ex=>({
      name: ex.name,
      sets: ex.sets.map(s=>({reps:s.reps, weight:s.weight, warmup:s.warmup, done:false}))
    })));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-sheet">
        <div className="modal-handle"/>

        {/* Header */}
        <div className="modal-title">🏆 Workout Complete!</div>
        <div className="modal-sub">
          {session.name} · {sessVol.toLocaleString()} lbs
          {vsOld!==null && <span style={{marginLeft:8,color:vsOld>=0?"var(--success)":"var(--danger)",fontWeight:700}}>{vsOld>=0?"↑":"↓"}{Math.abs(vsOld).toFixed(1)}% vs template</span>}
        </div>

        {/* Summary card */}
        <div className="card-sm" style={{marginBottom:14}}>
          <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom: chosenPct!==0 ? 10 : 0}}>
            <span style={{fontSize:13}}><span style={{color:"var(--muted)"}}>Session: </span><b>{sessVol.toLocaleString()} lbs</b></span>
            <span style={{fontSize:13}}><span style={{color:"var(--muted)"}}>New template: </span>
              <b style={{color:"var(--accent2)"}}>{newVol.toLocaleString()} lbs</b>
              {delta!==null && <span style={{marginLeft:4,color:delta>=0?"var(--success)":"var(--danger)",fontWeight:700}}>({delta>=0?"+":""}{delta.toFixed(1)}%)</span>}
            </span>
          </div>
          {chosenPct!==0 && (
            <div style={{fontSize:11,color:"var(--accent2)",background:"rgba(255,94,0,.1)",border:"1px solid rgba(255,94,0,.25)",borderRadius:6,padding:"6px 10px"}}>
              ⚡ +{chosenPct}% applied to all working set weights
            </div>
          )}
        </div>

        {/* Per-exercise breakdown */}
        <div style={{maxHeight:300,overflowY:"auto",marginBottom:14}}>
          {session.exercises.map((ex,eI)=>{
            const tmplEx = template?.exercises.find(te=>te.name===ex.name);
            const prevEx = preview[eI];
            return (
              <div key={eI} className="pw-ex">
                <div className="pw-ex-name">{ex.name}</div>
                <div className="pw-row pw-hdr">
                  <span/><span className="pw-cell">Was</span><span className="pw-cell">Session</span><span className="pw-cell">New</span><span className="pw-cell">Δ</span>
                </div>
                {ex.sets.map((s,sI)=>{
                  const ts = tmplEx?.sets[sI];
                  const ns = prevEx?.sets[sI];
                  const tW = Number(ts?.weight)||0, nW = Number(ns?.weight)||0;
                  const d  = tW>0&&nW>0 ? ((nW-tW)/tW*100) : null;
                  return (
                    <div key={sI} className="pw-row" style={s.warmup?{opacity:.4}:{}}>
                      <span style={{textAlign:"center",fontSize:10,color:s.warmup?"var(--accent2)":"var(--muted)",fontWeight:700}}>
                        {s.warmup?"W":sI-ex.sets.filter((st,k)=>k<sI&&st.warmup).length+1}
                      </span>
                      <span className="pw-cell" style={{color:"var(--muted)"}}>{ts?`${ts.reps||"—"}×${ts.weight||"—"}lb`:"—"}</span>
                      <span className="pw-cell">{s.reps||"—"}×{s.weight||"—"}lb</span>
                      <span className="pw-cell" style={{color:"var(--accent2)",fontWeight:chosenPct!==0?700:400}}>{ns?`${ns.reps||"—"}×${ns.weight||"—"}lb`:"—"}</span>
                      <span className="pw-cell">
                        {d!==null ? <span className={d>0?"up":d<0?"dn":"nu"}>{d>0?"+":""}{d.toFixed(1)}%</span> : <span className="nu">—</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-accent" style={{flex:2}} onClick={handleConfirm}>
            💾 Save as New Baseline{chosenPct!==0?` (+${chosenPct}%)`:""}
          </button>
          <button className="btn btn-ghost" style={{flex:1}} onClick={onDismiss}>Skip</button>
        </div>
        <div style={{fontSize:10,color:"var(--muted)",textAlign:"center",marginTop:6}}>
          Updates the template so your next session starts from today's weights{chosenPct!==0?` + ${chosenPct}%`:""}.
        </div>
      </div>
    </div>
  );
}
