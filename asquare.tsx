import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const USERS = {
  Antu:   { name: "Antu",   color: "#4F7EFF", light: "#EEF2FF", emoji: "💙" },
  Ayshee: { name: "Ayshee", color: "#FF6B9D", light: "#FFF0F6", emoji: "💗" },
};

const MOTIVATIONS = [
  "You've got this, love! 💪",
  "I'm so proud of you! ⭐",
  "Keep going! 🔥",
  "You're amazing! 🌟",
  "Crushing it! 🎯",
  "Believe in yourself! 💖",
  "Almost there! 🏁",
  "My hero! 🦸",
];

const WEEKLY_GOAL = 10;

export default function ASquare() {
  const [tasks, setTasks]       = useState([]);
  const [active, setActive]     = useState("Antu");
  const [input, setInput]       = useState("");
  const [due, setDue]           = useState("");
  const [tab, setTab]           = useState("tasks");
  const [notif, setNotif]       = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("asquare-v1");
        if (r) setTasks(JSON.parse(r.value));
      } catch (_) {}
      setLoading(false);
    })();
  }, []);

  const persist = (t) => window.storage.set("asquare-v1", JSON.stringify(t)).catch(() => {});

  const addTask = () => {
    if (!input.trim()) return;
    const t = { id: Date.now(), text: input.trim(), owner: active, done: false, due: due || null, motivation: null };
    const next = [t, ...tasks];
    setTasks(next); persist(next);
    setInput(""); setDue("");
  };

  const toggle = (id) => { const n = tasks.map(t => t.id===id ? {...t, done:!t.done} : t); setTasks(n); persist(n); };
  const remove = (id) => { const n = tasks.filter(t => t.id!==id); setTasks(n); persist(n); };

  const motivate = (id, owner) => {
    const msg = MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)];
    const n = tasks.map(t => t.id===id ? {...t, motivation: msg} : t);
    setTasks(n); persist(n);
    flash(`Sent to ${owner}! "${msg}"`);
  };

  const flash = (msg) => { setNotif(msg); setTimeout(() => setNotif(null), 3500); };

  const u = USERS[active];
  const partner = active === "Antu" ? "Ayshee" : "Antu";

  const stats = (name) => ({
    done:  tasks.filter(t => t.owner===name && t.done).length,
    total: tasks.filter(t => t.owner===name).length,
  });
  const sAntu   = stats("Antu");
  const sAyshee = stats("Ayshee");
  const totalDone = sAntu.done + sAyshee.done;
  const goalPct = Math.min((totalDone / WEEKLY_GOAL) * 100, 100);

  const chartData = [
    { name: "Antu",   done: sAntu.done,   pending: sAntu.total - sAntu.done,   color: "#4F7EFF" },
    { name: "Ayshee", done: sAyshee.done, pending: sAyshee.total - sAyshee.done, color: "#FF6B9D" },
  ];

  if (loading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",fontFamily:"sans-serif",color:"#aaa",fontSize:15}}>
      Loading A² Square…
    </div>
  );

  return (
    <div style={{fontFamily:"'Segoe UI',system-ui,sans-serif",minHeight:"100vh",background:"#FBF5F8",color:"#1a1a2e"}}>

      {/* Notification */}
      {notif && (
        <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",
          background:"#1a1a2e",color:"#fff",padding:"10px 20px",borderRadius:14,
          fontSize:13,zIndex:999,boxShadow:"0 4px 24px rgba(0,0,0,.25)",whiteSpace:"nowrap",maxWidth:"90vw",overflow:"hidden",textOverflow:"ellipsis"}}>
          {notif}
        </div>
      )}

      {/* Header */}
      <div style={{background:"#fff",borderBottom:"1px solid #f0e6ea",padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:10}}>
        <div>
          <div style={{fontSize:22,fontWeight:900,letterSpacing:"-1px",background:"linear-gradient(90deg,#4F7EFF,#FF6B9D)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
            A² Square
          </div>
          <div style={{fontSize:11,color:"#bbb",marginTop:1}}>Antu &amp; Ayshee's shared space 💑</div>
        </div>
        <div style={{display:"flex",gap:6}}>
          {Object.values(USERS).map(uu => (
            <button key={uu.name} onClick={() => setActive(uu.name)} style={{
              padding:"6px 13px",borderRadius:20,border:"2px solid",
              borderColor: active===uu.name ? uu.color : "#e8e0e5",
              background: active===uu.name ? uu.color : "#fff",
              color: active===uu.name ? "#fff" : "#aaa",
              fontWeight:700,fontSize:12,cursor:"pointer",transition:"all .2s"
            }}>{uu.emoji} {uu.name}</button>
          ))}
        </div>
      </div>

      <div style={{maxWidth:480,margin:"0 auto",padding:"18px 14px"}}>

        {/* Weekly goal bar */}
        <div style={{background:"#fff",borderRadius:16,padding:14,marginBottom:14,boxShadow:"0 2px 10px rgba(0,0,0,.05)"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{fontSize:12,fontWeight:700,color:"#888"}}>Weekly Goal 🎯</span>
            <span style={{fontSize:12,color:"#aaa"}}>{totalDone} / {WEEKLY_GOAL} done</span>
          </div>
          <div style={{background:"#f5eef2",borderRadius:99,height:10,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:99,
              background:"linear-gradient(90deg,#4F7EFF,#FF6B9D)",
              width:`${goalPct}%`,transition:"width .6s ease"}} />
          </div>
          {totalDone >= WEEKLY_GOAL && (
            <div style={{textAlign:"center",fontSize:13,color:"#FF6B9D",marginTop:8,fontWeight:700}}>
              🎉 Weekly goal crushed! You're both amazing!
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          {[["tasks","📋 Tasks"],["stats","📊 Stats"]].map(([k,label]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              flex:1,padding:"10px 0",borderRadius:12,border:"none",
              background: tab===k ? u.color : "#fff",
              color: tab===k ? "#fff" : "#aaa",
              fontWeight:700,fontSize:13,cursor:"pointer",
              boxShadow:"0 2px 8px rgba(0,0,0,.05)",transition:"all .2s"
            }}>{label}</button>
          ))}
        </div>

        {/* ── TASKS TAB ── */}
        {tab==="tasks" && <>
          {/* Add task */}
          <div style={{background:"#fff",borderRadius:16,padding:14,marginBottom:14,boxShadow:"0 2px 10px rgba(0,0,0,.05)"}}>
            <div style={{fontSize:12,fontWeight:700,color:u.color,marginBottom:10}}>{u.emoji} Adding as {active}</div>
            <input value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&addTask()}
              placeholder="What needs to be done?"
              style={{width:"100%",padding:"10px 13px",borderRadius:10,border:"1.5px solid #f0e0e6",
                fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit",marginBottom:8}} />
            <div style={{display:"flex",gap:8}}>
              <input type="date" value={due} onChange={e=>setDue(e.target.value)}
                style={{flex:1,padding:"8px 12px",borderRadius:10,border:"1.5px solid #f0e0e6",
                  fontSize:13,outline:"none",fontFamily:"inherit",color:"#555"}} />
              <button onClick={addTask} style={{
                padding:"8px 20px",borderRadius:10,border:"none",
                background:u.color,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>
                Add
              </button>
            </div>
          </div>

          {/* Task list */}
          {tasks.length===0 && (
            <div style={{textAlign:"center",color:"#ccc",padding:"48px 0",fontSize:14}}>
              No tasks yet!<br/>Add your first one ✨
            </div>
          )}
          {tasks.map(task => {
            const owner = USERS[task.owner];
            const isOwn = task.owner === active;
            const isOverdue = task.due && !task.done && new Date(task.due) < new Date();
            return (
              <div key={task.id} style={{
                background:"#fff",borderRadius:14,padding:"13px 14px",marginBottom:10,
                boxShadow:"0 2px 8px rgba(0,0,0,.05)",borderLeft:`4px solid ${owner.color}`,
                opacity: task.done ? .55 : 1,transition:"opacity .2s"}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
                  {/* Checkbox */}
                  <button onClick={()=>toggle(task.id)} style={{
                    width:22,height:22,borderRadius:6,border:`2px solid ${owner.color}`,
                    background: task.done ? owner.color : "#fff",cursor:"pointer",
                    flexShrink:0,marginTop:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {task.done && <span style={{color:"#fff",fontSize:12,fontWeight:900}}>✓</span>}
                  </button>
                  {/* Content */}
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:14,fontWeight:500,
                      textDecoration: task.done ? "line-through" : "none",
                      color: task.done ? "#bbb" : "#1a1a2e",wordBreak:"break-word"}}>
                      {task.text}
                    </div>
                    <div style={{display:"flex",gap:8,marginTop:5,flexWrap:"wrap",alignItems:"center"}}>
                      <span style={{fontSize:11,color:owner.color,fontWeight:700}}>{owner.emoji} {task.owner}</span>
                      {task.due && (
                        <span style={{fontSize:11,color: isOverdue ? "#ff6b6b" : "#bbb"}}>
                          📅 {task.due}{isOverdue && " ⚠️"}
                        </span>
                      )}
                    </div>
                    {task.motivation && (
                      <div style={{marginTop:7,fontSize:12,color:"#FF6B9D",
                        background:"#FFF0F6",padding:"4px 10px",borderRadius:8,display:"inline-block",fontWeight:500}}>
                        {task.motivation}
                      </div>
                    )}
                  </div>
                  {/* Actions */}
                  <div style={{display:"flex",flexDirection:"column",gap:5,flexShrink:0}}>
                    {!isOwn && (
                      <button onClick={()=>motivate(task.id, task.owner)} title={`Motivate ${task.owner}`} style={{
                        padding:"5px 9px",borderRadius:8,border:"none",
                        background:"#FFF0F6",color:"#FF6B9D",fontSize:15,cursor:"pointer",lineHeight:1}}>
                        💌
                      </button>
                    )}
                    <button onClick={()=>remove(task.id)} style={{
                      padding:"5px 9px",borderRadius:8,border:"none",
                      background:"#fff0f0",color:"#ffaaaa",fontSize:12,cursor:"pointer",lineHeight:1}}>
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </>}

        {/* ── STATS TAB ── */}
        {tab==="stats" && <>
          {/* Stat cards */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
            {[["Antu",sAntu],["Ayshee",sAyshee]].map(([name, s]) => {
              const uu = USERS[name];
              const pct = s.total ? Math.round((s.done/s.total)*100) : 0;
              return (
                <div key={name} style={{background:"#fff",borderRadius:14,padding:14,boxShadow:"0 2px 8px rgba(0,0,0,.05)"}}>
                  <div style={{fontSize:26}}>{uu.emoji}</div>
                  <div style={{fontWeight:800,color:uu.color,fontSize:15,marginTop:4}}>{name}</div>
                  <div style={{fontSize:28,fontWeight:900,marginTop:6,lineHeight:1}}>
                    {s.done}<span style={{fontSize:13,color:"#ccc",fontWeight:400}}> / {s.total}</span>
                  </div>
                  <div style={{fontSize:11,color:"#bbb",marginBottom:8}}>tasks done</div>
                  <div style={{background:"#f5eef2",borderRadius:99,height:7,overflow:"hidden"}}>
                    <div style={{height:"100%",borderRadius:99,background:uu.color,width:`${pct}%`,transition:"width .5s"}} />
                  </div>
                  <div style={{fontSize:12,color:uu.color,marginTop:5,fontWeight:700}}>{pct}% complete</div>
                </div>
              );
            })}
          </div>

          {/* Bar chart */}
          <div style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 2px 8px rgba(0,0,0,.05)",marginBottom:14}}>
            <div style={{fontSize:12,fontWeight:700,color:"#888",marginBottom:12}}>Tasks Breakdown</div>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={chartData} barSize={40} barGap={12}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize:12,fill:"#aaa"}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize:11,fill:"#ccc"}} allowDecimals={false} />
                <Tooltip cursor={{fill:"#f9f2f6"}} contentStyle={{borderRadius:10,border:"none",boxShadow:"0 2px 12px rgba(0,0,0,.1)",fontSize:12}} />
                <Bar dataKey="done" name="Done" stackId="a" radius={[0,0,0,0]}>
                  {chartData.map((e,i) => <Cell key={i} fill={e.color} />)}
                </Bar>
                <Bar dataKey="pending" name="Pending" stackId="a" radius={[8,8,0,0]}>
                  {chartData.map((e,i) => <Cell key={i} fill="#f0e8ee" />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fun message */}
          <div style={{background:"linear-gradient(135deg,#EEF2FF,#FFF0F6)",borderRadius:14,padding:16,textAlign:"center",boxShadow:"0 2px 8px rgba(0,0,0,.05)"}}>
            <div style={{fontSize:22,marginBottom:6}}>💑</div>
            <div style={{fontSize:13,fontWeight:700,color:"#555"}}>Together you've completed</div>
            <div style={{fontSize:36,fontWeight:900,background:"linear-gradient(90deg,#4F7EFF,#FF6B9D)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{totalDone}</div>
            <div style={{fontSize:13,color:"#aaa"}}>tasks as a team!</div>
          </div>
        </>}
      </div>
    </div>
  );
}
