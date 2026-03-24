// ===================== EMAILJS CONFIG =====================
const EMAILJS_SERVICE_ID  = 'service_t4i0kg6';
const EMAILJS_TEMPLATE_ID = 'template_9whhyhb';
const EMAILJS_PUBLIC_KEY  = 'stgftlwBW_iwI_xP8';

function initEmailJS() {
    if (typeof emailjs !== 'undefined') emailjs.init(EMAILJS_PUBLIC_KEY);
}

function sendEmail(toName, toEmail, subject, message) {
    try {
        if (typeof emailjs === 'undefined' || !toEmail) return;
        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            to_name: toName, to_email: toEmail,
            subject: subject, message: message,
            from_email: 'communityconnect@support.com'
        }).then(() => console.log('Email sent'))
          .catch(err => console.log('Email error:', err));
    } catch(e) { console.log('Email skip'); }
}

// ===================== USER STORE =====================
const users = [{ email: 'demo@community.com', password: 'demo123', name: 'Demo User' }];
let currentUser    = null;
let map            = null;
let mainSiteInited = false;
let ideasCount     = 156;
let resolvedCount  = 189;
let issueCount     = 247;

// ===================== AUTH =====================
function switchTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    if (tab === 'login') {
        document.querySelectorAll('.auth-tab')[0].classList.add('active');
        document.getElementById('login-form').classList.add('active');
    } else if (tab === 'signup') {
        document.querySelectorAll('.auth-tab')[1].classList.add('active');
        document.getElementById('signup-form').classList.add('active');
    } else if (tab === 'admin') {
        document.querySelectorAll('.auth-tab')[2].classList.add('active');
        document.getElementById('admin-form').classList.add('active');
    }
    clearErrors();
}

function clearErrors() {
    document.querySelectorAll('.err-msg').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('.a-group input').forEach(i => i.classList.remove('error'));
}

function showError(inputId, msgId) {
    document.getElementById(inputId).classList.add('error');
    document.getElementById(msgId).classList.add('show');
}

function handleLogin() {
    clearErrors();
    const email = document.getElementById('login-email').value.trim();
    const pass  = document.getElementById('login-pass').value.trim();
    if (!email || !email.includes('@')) { showError('login-email','le-err'); return; }
    if (!pass || pass.length < 6)       { showError('login-pass','lp-err'); return; }
    const user = users.find(u => u.email === email && u.password === pass);
    if (!user) { showError('login-pass','lp-err'); return; }
    loginSuccess(user);
}

function handleSignup() {
    clearErrors();
    const name    = document.getElementById('signup-name').value.trim();
    const email   = document.getElementById('signup-email').value.trim();
    const pass    = document.getElementById('signup-pass').value.trim();
    const confirm = document.getElementById('signup-confirm').value.trim();
    if (!name)                          { showError('signup-name','sn-err'); return; }
    if (!email || !email.includes('@')) { showError('signup-email','se-err'); return; }
    if (!pass || pass.length < 6)       { showError('signup-pass','sp-err'); return; }
    if (pass !== confirm)               { showError('signup-confirm','sc-err'); return; }
    if (users.find(u => u.email === email)) {
        document.getElementById('se-err').textContent = 'This email is already registered!';
        showError('signup-email','se-err'); return;
    }
    users.push({ email, password: pass, name });
    loginSuccess({ email, password: pass, name });
}

function loginSuccess(user) {
    currentUser = user;
    const fn = user.name.split(' ')[0];
    document.getElementById('hero-username').textContent = fn;
    document.getElementById('nav-name').textContent      = fn;
    document.getElementById('nav-avatar').textContent    = fn.charAt(0).toUpperCase();
    document.getElementById('auth-page').style.display   = 'none';
    document.getElementById('main-site').style.display   = 'block';
    initEmailJS();
    sendEmail(fn, user.email, '👋 Welcome to Community Connect!',
        'Hello ' + fn + ',\n\nWelcome to Community Connect!\n\nYou can now:\n- Report local issues\n- Share ideas\n- Join volunteer drives\n- Track issues on live map\n\nLet\'s make our community better!\n\nRegards,\nCommunity Connect Team');
    initMainSite();
}

function handleLogout() {
    currentUser = null; map = null; mainSiteInited = false;
    document.getElementById('main-site').style.display = 'none';
    document.getElementById('auth-page').style.display = 'flex';
    document.getElementById('login-email').value = '';
    document.getElementById('login-pass').value  = '';
    clearErrors(); switchTab('login'); window.scrollTo(0,0);
}

document.querySelectorAll('#login-form input').forEach(i =>
    i.addEventListener('keydown', e => { if (e.key==='Enter') handleLogin(); }));
document.querySelectorAll('#signup-form input').forEach(i =>
    i.addEventListener('keydown', e => { if (e.key==='Enter') handleSignup(); }));

// ===================== MAIN SITE =====================
function initMainSite() {
    if (mainSiteInited) return;
    mainSiteInited = true;
    window.scrollTo(0,0);

    // Set name fields
    const rn = document.getElementById('r-name'); if (rn && currentUser) rn.value = currentUser.name;
    const vn = document.getElementById('v-name'); if (vn && currentUser) vn.value = currentUser.name;

    // Mobile menu
    const mt = document.querySelector('.menu-toggle');
    const nl = document.querySelector('.nav-links');
    if (mt && nl) {
        mt.onclick = () => nl.classList.toggle('active');
        document.querySelectorAll('.nav-links a').forEach(l => l.addEventListener('click', () => nl.classList.remove('active')));
    }

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function(e) {
            e.preventDefault();
            const t = document.querySelector(this.getAttribute('href'));
            if (t) window.scrollTo({ top: t.offsetTop - 70, behavior: 'smooth' });
        });
    });

    // Fade animations
    const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) { en.target.style.opacity='1'; en.target.style.transform='translateY(0)'; }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.feature-card,.stat-card,.issue-card,.about-feature,.vol-drive-card,.idea-wall-card,.resolved-wall-card').forEach(el => {
        el.style.opacity='0'; el.style.transform='translateY(20px)';
        el.style.transition='opacity 0.6s ease, transform 0.6s ease';
        obs.observe(el);
    });

    // Navbar scroll
    window.addEventListener('scroll', () => {
        const nb = document.querySelector('.navbar');
        if (nb) nb.style.background = window.scrollY > 50
            ? 'linear-gradient(135deg,#1e40af,#6b21a8)'
            : 'linear-gradient(135deg,#2563eb,#7c3aed)';
    });

    // ===== REPORT FORM =====
    const rf = document.getElementById('reportForm');
    if (rf) {
        rf.onsubmit = function(e) {
            e.preventDefault();
            const name     = document.getElementById('r-name').value.trim();
            const title    = document.getElementById('r-title').value.trim();
            const location = document.getElementById('r-location').value.trim();
            const city     = document.getElementById('r-city').value;
            const desc     = document.getElementById('r-desc').value.trim();
            const category = document.getElementById('r-category').value;
            const priority = document.getElementById('r-priority').value;

            if (!name||!title||!location||!city||!desc||!category||!priority) {
                showNotification('Please fill all required fields!','error'); return;
            }

            addNewIssueCard({ title, location, city, desc, category, priority, name });
            addMarkerToMap({ title, location, city, category });
            issueCount++;
            document.getElementById('stat-issues').textContent = issueCount;

            this.reset();
            if (currentUser) document.getElementById('r-name').value = currentUser.name;

            sendEmail(
                currentUser ? currentUser.name.split(' ')[0] : name,
                currentUser ? currentUser.email : '',
                '✅ Issue Reported — Community Connect',
                'Hello ' + (currentUser ? currentUser.name.split(' ')[0] : name) + ',\n\nYour issue has been reported!\n\nTitle: ' + title + '\nLocation: ' + location + '\nCategory: ' + category + '\nPriority: ' + priority + '\n\nOur team will take action soon.\n\nRegards,\nCommunity Connect Team'
            );

            showNotification('Issue reported! Confirmation email sent. 📧','success');
            setTimeout(() => { const s = document.getElementById('issues'); if(s) s.scrollIntoView({behavior:'smooth'}); }, 1200);
        };
    }

    // ===== IDEA FORM =====
    const idf = document.getElementById('ideaForm');
    if (idf) {
        idf.onsubmit = function(e) {
            e.preventDefault();
            const name     = document.getElementById('i-name').value.trim();
            const email    = document.getElementById('i-email').value.trim();
            const category = document.getElementById('i-category').value;
            const title    = document.getElementById('i-title').value.trim();
            const desc     = document.getElementById('i-desc').value.trim();
            const impact   = document.getElementById('i-impact').value.trim();

            if (!name||!email||!category||!title||!desc) {
                showNotification('Please fill all required fields!','error'); return;
            }

            const newIdea = { name, title, category, desc, impact, votes: 0, time: 'Just now' };
            ideasCount++;
            document.getElementById('stat-ideas').textContent = ideasCount;
            const wc = document.getElementById('ideas-wall-count');
            if (wc) wc.textContent = parseInt(wc.textContent) + 1;

            addIdeaCard(newIdea, true);
            this.reset();

            sendEmail(
                name.split(' ')[0], email,
                '💡 Idea Shared — Community Connect',
                'Hello ' + name.split(' ')[0] + ',\n\nYour idea "' + title + '" has been added to the Ideas Wall!\n\nCategory: ' + category + '\n\nCommunity members can now view and support your idea.\n\nRegards,\nCommunity Connect Team'
            );

            showNotification('Idea added to Ideas Wall! Email sent. 📧','success');
            setTimeout(() => { const w = document.getElementById('ideas-wall'); if(w) w.scrollIntoView({behavior:'smooth'}); }, 1200);
        };
    }

    // ===== VOLUNTEER FORM =====
    const vf = document.getElementById('volunteerForm');
    if (vf) {
        vf.onsubmit = function(e) {
            e.preventDefault();
            const name = document.getElementById('v-name').value.trim();
            if (!name) { showNotification('Please fill all required fields!','error'); return; }

            this.reset();
            if (currentUser) document.getElementById('v-name').value = currentUser.name;

            sendEmail(
                name.split(' ')[0],
                currentUser ? currentUser.email : '',
                '🙋 Volunteer Registration — Community Connect',
                'Hello ' + name.split(' ')[0] + ',\n\nThank you for registering as a volunteer!\n\nOur team will contact you soon about upcoming drives.\n\nTogether we make a difference!\n\nRegards,\nCommunity Connect Team'
            );

            showNotification('Registered as volunteer! Email sent. 🙋📧','success');
        };
    }

    // Filter tabs
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const filter = tab.getAttribute('data-filter');
            document.querySelectorAll('.issue-card').forEach(card => {
                const status = card.getAttribute('data-status');
                if (filter==='all'||status===filter) {
                    card.style.display='block';
                    setTimeout(() => { card.style.opacity='1'; card.style.transform='translateY(0)'; }, 100);
                } else {
                    card.style.opacity='0'; card.style.transform='translateY(20px)';
                    setTimeout(() => { card.style.display='none'; }, 300);
                }
            });
        });
    });

    // Vote buttons
    document.querySelectorAll('.vote-btn').forEach(btn => {
        let voted = false;
        btn.addEventListener('click', function() {
            if (!voted) {
                this.querySelector('span').textContent = parseInt(this.querySelector('span').textContent) + 1;
                this.style.background='#dbeafe'; this.style.color='#2563eb';
                voted = true;
                showNotification('👍 Vote counted!','success');
            }
        });
    });

    // Comment buttons
    document.querySelectorAll('.comment-btn').forEach(btn =>
        btn.addEventListener('click', () => showNotification('Comment feature coming soon!','success')));

    // Stats counter
    const sObs = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting && !en.target.classList.contains('counted')) {
                const el = en.target.querySelector('h3');
                const target = parseInt(el.textContent.replace(/,/g,''));
                el.textContent = '0'; let cur = 0;
                const t = setInterval(() => {
                    cur += target/80;
                    if (cur >= target) { el.textContent = target.toLocaleString(); clearInterval(t); }
                    else el.textContent = Math.floor(cur).toLocaleString();
                }, 20);
                en.target.classList.add('counted');
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-card').forEach(s => sObs.observe(s));

    // File preview
    document.querySelectorAll('input[type="file"]').forEach(input => {
        input.addEventListener('change', function() {
            const ex = this.parentElement.querySelector('.file-preview'); if (ex) ex.remove();
            if (this.files.length > 0) {
                const p = document.createElement('div');
                p.style.cssText = 'margin-top:0.5rem;padding:0.5rem;background:#f1f5f9;border-radius:5px;font-size:0.875rem;color:#475569;';
                p.innerHTML = '<strong>Selected:</strong> ' + Array.from(this.files).map(f=>f.name).join(', ');
                this.parentElement.appendChild(p);
            }
        });
    });

    // Map lazy load
    const mapObs = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting && !map) initMap(); });
    }, { threshold: 0.1 });
    const ms = document.getElementById('map');
    if (ms) mapObs.observe(ms);
}

// ===================== ADD IDEA CARD =====================
function addIdeaCard(idea, prepend) {
    const grid = document.getElementById('ideas-wall-grid');
    if (!grid) return;
    const card = document.createElement('div');
    card.className = 'idea-wall-card';
    card.style.cssText = 'opacity:0;transform:translateY(20px);transition:opacity 0.5s ease,transform 0.5s ease;';
    card.innerHTML =
        '<div class="idea-wall-top">' +
            '<span class="idea-cat-badge">'+(idea.category||'💬 General')+'</span>' +
            '<span class="idea-time">'+idea.time+'</span>' +
        '</div>' +
        '<h3>'+idea.title+'</h3>' +
        '<p>'+idea.desc+'</p>' +
        (idea.impact ? '<div class="idea-impact"><strong>Impact:</strong> '+idea.impact+'</div>' : '') +
        '<div class="idea-wall-footer">' +
            '<span class="idea-author">👤 '+idea.name+'</span>' +
            '<button class="idea-upvote-btn" onclick="upvoteIdea(this)">▲ Support <span>'+idea.votes+'</span></button>' +
        '</div>';
    if (prepend) grid.insertBefore(card, grid.firstChild);
    else grid.appendChild(card);
    setTimeout(() => { card.style.opacity='1'; card.style.transform='translateY(0)'; }, 50);
}

// ===================== ADD ISSUE CARD =====================
function addNewIssueCard(issue) {
    const grid = document.querySelector('.issues-grid');
    if (!grid) return;
    const pk = issue.priority.toLowerCase().includes('low') ? 'low'
        : issue.priority.toLowerCase().includes('medium') ? 'medium'
        : issue.priority.toLowerCase().includes('critical') ? 'critical' : 'high';
    const card = document.createElement('div');
    card.className = 'issue-card';
    card.setAttribute('data-status','pending');
    card.style.cssText = 'opacity:0;transform:translateY(20px);transition:opacity 0.5s ease,transform 0.5s ease;';
    card.innerHTML =
        '<div class="issue-header"><span class="issue-badge pending">Pending</span><span class="issue-date">Just now</span></div>' +
        '<h3>'+issue.title+'</h3>' +
        '<p class="issue-location">📍 '+issue.location+(issue.city ? ', '+issue.city : '')+'</p>' +
        '<p class="issue-desc">'+issue.desc+'</p>' +
        '<div class="issue-meta"><span class="category">'+issue.category+'</span><span class="priority '+pk+'">'+issue.priority+'</span></div>' +
        '<div class="issue-engagement">' +
            '<button class="vote-btn" onclick="voteThis(this)">👍 <span>0</span></button>' +
            '<button class="comment-btn" onclick="showNotification(\'Coming soon!\',\'success\')">💬 <span>0 comments</span></button>' +
        '</div>';
    grid.insertBefore(card, grid.firstChild);
    setTimeout(() => { card.style.opacity='1'; card.style.transform='translateY(0)'; }, 50);
}

function upvoteIdea(btn) {
    if (btn.classList.contains('voted')) return;
    btn.classList.add('voted');
    btn.querySelector('span').textContent = parseInt(btn.querySelector('span').textContent) + 1;
    showNotification('▲ You supported this idea!','success');
}

function voteThis(btn) {
    btn.querySelector('span').textContent = parseInt(btn.querySelector('span').textContent) + 1;
    btn.style.background='#dbeafe'; btn.style.color='#2563eb';
    showNotification('👍 Vote counted!','success');
}

function joinDrive(btn) {
    if (btn.classList.contains('joined')) return;
    btn.classList.add('joined'); btn.textContent='✓ Joined!'; btn.style.background='#10b981';
    const sl = btn.previousElementSibling;
    if (sl && sl.classList.contains('vol-slots')) {
        const m = sl.textContent.match(/(\d+)/);
        if (m) sl.textContent = Math.max(0, parseInt(m[1])-1) + ' slots remaining';
    }
    showNotification('Joined drive! We will contact you soon.','success');
}

// ===================== CITY COORDINATES =====================
const cityCoords = {
    'Udaipur':   [24.5854, 73.7125],
    'Jaipur':    [26.9124, 75.7873],
    'Jodhpur':   [26.2389, 73.0243],
    'Kota':      [25.2138, 75.8648],
    'Ajmer':     [26.4499, 74.6399],
    'Bikaner':   [28.0229, 73.3119],
    'Alwar':     [27.5530, 76.6346],
    'Bharatpur': [27.2152, 77.4931],
    'Sikar':     [27.6094, 75.1399],
    'Other':     [26.9124, 75.7873]
};

function addMarkerToMap(issue) {
    // Initialize map if not yet done
    if (!map) initMap();
    if (!map) return;
    const coords = cityCoords[issue.city] || cityCoords['Other'];
    // Slight random offset so multiple issues in same city don't overlap
    const lat = coords[0] + (Math.random() - 0.5) * 0.015;
    const lng = coords[1] + (Math.random() - 0.5) * 0.015;

    const ic = {
        pending:  L.divIcon({ className:'', html:'<div style="width:14px;height:14px;border-radius:50%;background:#f59e0b;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>', iconSize:[14,14], iconAnchor:[7,7], popupAnchor:[0,-10] }),
        progress: L.divIcon({ className:'', html:'<div style="width:14px;height:14px;border-radius:50%;background:#2563eb;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>', iconSize:[14,14], iconAnchor:[7,7], popupAnchor:[0,-10] }),
        resolved: L.divIcon({ className:'', html:'<div style="width:14px;height:14px;border-radius:50%;background:#10b981;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>', iconSize:[14,14], iconAnchor:[7,7], popupAnchor:[0,-10] })
    };

    L.marker([lat, lng], { icon: ic['pending'] }).addTo(map).bindPopup(
        '<div style="min-width:200px;font-family:Segoe UI,sans-serif;">' +
        '<p style="font-weight:700;font-size:0.88rem;color:#1e293b;margin-bottom:4px;">' + issue.title + '</p>' +
        '<p style="font-size:0.76rem;color:#2563eb;font-weight:600;margin-bottom:3px;">📍 ' + issue.location + ', ' + issue.city + '</p>' +
        '<p style="font-size:0.76rem;color:#475569;margin-bottom:6px;">' + issue.category + ' | 👍 0 votes</p>' +
        '<span style="background:#fef3c7;color:#92400e;padding:2px 9px;border-radius:50px;font-size:0.72rem;font-weight:600;">Pending</span>' +
        '</div>', { maxWidth: 240 }
    ).openPopup();

    // Pan map to the new marker
    map.setView([lat, lng], 13);
}

// ===================== MAP =====================
function initMap() {
    if (map) return;
    map = L.map('community-map').setView([24.5854, 73.7125], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19
    }).addTo(map);

    function mkIcon(c) {
        return L.divIcon({ className:'',
            html: '<div style="width:14px;height:14px;border-radius:50%;background:'+c+';border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>',
            iconSize:[14,14], iconAnchor:[7,7], popupAnchor:[0,-10] });
    }

    const ic = { pending:mkIcon('#f59e0b'), progress:mkIcon('#2563eb'), resolved:mkIcon('#10b981') };
    const lb = { pending:'Pending', progress:'In Progress', resolved:'Resolved' };
    const bg = { pending:'#fef3c7', progress:'#dbeafe', resolved:'#d1fae5' };
    const tx = { pending:'#92400e', progress:'#1e40af', resolved:'#065f46' };

    [
        { lat:24.5926, lng:73.6820, title:'Broken Street Lights near Fatehsagar Lake', loc:'Fatehsagar Road, Near Boat Club', cat:'⚡ Electricity', status:'progress', votes:56 },
        { lat:24.5855, lng:73.7115, title:'Pothole on Sukhadia Circle Ring Road', loc:'Sukhadia Circle, Near Celebration Mall', cat:'🛣️ Roads', status:'resolved', votes:89 },
        { lat:24.6018, lng:73.7205, title:'Irregular Water Supply in Hiran Magri', loc:'Hiran Magri Sector 11', cat:'💧 Water Supply', status:'pending', votes:112 },
        { lat:24.5722, lng:73.6958, title:'Garbage Overflowing at Bapu Bazaar', loc:'Bapu Bazaar Market, Old City', cat:'🗑️ Garbage', status:'progress', votes:67 },
        { lat:24.5975, lng:73.7340, title:'No Speed Breakers Near Delhi Public School', loc:'DPS Road, Pratap Nagar', cat:'🚸 Safety', status:'pending', votes:143 },
        { lat:24.5760, lng:73.6872, title:'Gulab Bagh Park Equipment Broken', loc:'Gulab Bagh, Chetak Circle', cat:'🌳 Parks', status:'resolved', votes:44 }
    ].forEach(i => {
        L.marker([i.lat,i.lng],{icon:ic[i.status]}).addTo(map).bindPopup(
            '<div style="min-width:200px;font-family:Segoe UI,sans-serif;">' +
            '<p style="font-weight:700;font-size:0.88rem;color:#1e293b;margin-bottom:4px;">'+i.title+'</p>' +
            '<p style="font-size:0.76rem;color:#2563eb;font-weight:600;margin-bottom:3px;">📍 '+i.loc+'</p>' +
            '<p style="font-size:0.76rem;color:#475569;margin-bottom:6px;">'+i.cat+' | 👍 '+i.votes+' votes</p>' +
            '<span style="background:'+bg[i.status]+';color:'+tx[i.status]+';padding:2px 9px;border-radius:50px;font-size:0.72rem;font-weight:600;">'+lb[i.status]+'</span>' +
            '</div>', { maxWidth:240 });
    });
}

// ===================== NOTIFICATION =====================
function showNotification(msg, type) {
    const ex = document.querySelector('.notif-toast'); if (ex) ex.remove();
    const n = document.createElement('div');
    n.className = 'notif-toast';
    n.style.cssText = 'position:fixed;top:90px;right:20px;background:'+(type==='success'?'#10b981':'#ef4444')+';color:white;padding:1rem 1.5rem;border-radius:10px;box-shadow:0 4px 15px rgba(0,0,0,0.2);z-index:10000;max-width:320px;font-weight:500;font-family:Segoe UI,sans-serif;';
    n.innerHTML = '<div style="display:flex;align-items:center;gap:0.5rem;"><span style="font-size:1.3rem;">'+(type==='success'?'✅':'❌')+'</span><span>'+msg+'</span></div>';
    document.body.appendChild(n);
    setTimeout(() => { if (n.parentNode) n.remove(); }, 4000);
}

// ===================== ADMIN DATA =====================
const ADMIN_EMAIL    = 'admin@community.com';
const ADMIN_PASSWORD = 'admin123';

const adminIssues = [
    { id:1, title:'Broken Street Lights near Fatehsagar Lake', location:'Fatehsagar Road, Udaipur', category:'⚡ Electricity', priority:'High', status:'progress' },
    { id:2, title:'Pothole on Sukhadia Circle Ring Road',       location:'Sukhadia Circle, Udaipur',  category:'🛣️ Roads',       priority:'Critical', status:'resolved' },
    { id:3, title:'Irregular Water Supply in Hiran Magri',      location:'Hiran Magri Sec 11, Udaipur',category:'💧 Water Supply',priority:'High',     status:'pending' },
    { id:4, title:'Garbage Overflowing at Bapu Bazaar',         location:'Bapu Bazaar, Udaipur',       category:'🗑️ Garbage',    priority:'Medium',   status:'progress' },
    { id:5, title:'No Speed Breakers Near Delhi Public School', location:'DPS Road, Pratap Nagar',     category:'🚸 Safety',     priority:'High',     status:'pending' },
    { id:6, title:'Gulab Bagh Park Equipment Broken',           location:'Gulab Bagh, Udaipur',        category:'🌳 Parks',      priority:'Low',      status:'resolved' },
    { id:7, title:'Drainage Blocked Near Clock Tower',          location:'Clock Tower, Old City',      category:'🚿 Drainage',   priority:'High',     status:'pending' },
    { id:8, title:'Stray Dogs Menace in Sector 14',             location:'Hiran Magri Sec 14, Udaipur',category:'🐕 Safety',    priority:'Medium',   status:'pending' },
];

const adminIdeas = [
    { id:1, title:'Solar Panels on Bus Stops',        category:'Environment', by:'Rahul Sharma',  votes:45, status:'approved' },
    { id:2, title:'Free Wi-Fi in Public Gardens',     category:'Digital',     by:'Priya Mehta',   votes:38, status:'pending' },
    { id:3, title:'Rainwater Harvesting in Schools',  category:'Environment', by:'Suresh Patel',  votes:62, status:'approved' },
    { id:4, title:'Digital Notice Boards in Wards',   category:'Digital',     by:'Anita Singh',   votes:27, status:'pending' },
    { id:5, title:'Cycle Lanes on Major Roads',       category:'Transport',   by:'Vikram Joshi',  votes:55, status:'pending' },
];

// ===================== ADMIN AUTH =====================
function handleAdminLogin_OLD() {
    const email = document.getElementById('admin-email').value.trim();
    const pass  = document.getElementById('admin-pass').value.trim();
    document.querySelectorAll('.err-msg').forEach(e => e.classList.remove('show'));
    if (!email || !email.includes('@')) { document.getElementById('ae-err').classList.add('show'); return; }
    if (email !== ADMIN_EMAIL || pass !== ADMIN_PASSWORD) { document.getElementById('ap-err').classList.add('show'); return; }
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    document.getElementById('main-site').style.display = 'none';
    populateAdminTables();
    window.scrollTo(0,0);
}

function handleAdminLogout() {
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('auth-page').style.display = 'flex';
    document.getElementById('admin-email').value = '';
    document.getElementById('admin-pass').value = '';
    switchTab('login'); window.scrollTo(0,0);
}

// ===================== ADMIN TABS =====================
function showAdminTab(tab) {
    document.querySelectorAll('.admin-tab-content').forEach(t => t.style.display='none');
    document.getElementById('tab-'+tab).style.display = 'block';
    document.querySelectorAll('.admin-nav-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ===================== POPULATE TABLES =====================
function populateAdminTables() {
    populateIssuesTable(adminIssues);
    populateIdeasTable(adminIdeas);
    populateUsersTable();
    document.getElementById('adm-stat-users').textContent = users.length;
}

function populateIssuesTable(data) {
    const tbody = document.getElementById('admin-issues-tbody');
    if (!tbody) return;
    tbody.innerHTML = data.map((iss, i) => {
        const pk = iss.priority.toLowerCase();
        return `<tr data-status="${iss.status}">
            <td><strong>#${iss.id}</strong></td>
            <td style="max-width:220px;">${iss.title}</td>
            <td style="color:#64748b;font-size:0.82rem;">${iss.location}</td>
            <td>${iss.category}</td>
            <td class="adm-priority-${pk}">${iss.priority}</td>
            <td>
                <select class="adm-status-select" onchange="updateIssueStatus(this,${iss.id})" style="color:${iss.status==='resolved'?'#065f46':iss.status==='progress'?'#1e40af':'#92400e'};">
                    <option value="pending"  ${iss.status==='pending' ?'selected':''}>⏳ Pending</option>
                    <option value="progress" ${iss.status==='progress'?'selected':''}>🔧 In Progress</option>
                    <option value="resolved" ${iss.status==='resolved'?'selected':''}>✅ Resolved</option>
                </select>
            </td>
            <td><button class="adm-action-btn reject-btn" onclick="deleteAdminIssue(${iss.id},this)">🗑️ Remove</button></td>
        </tr>`;
    }).join('');
}

function populateIdeasTable(data) {
    const tbody = document.getElementById('admin-ideas-tbody');
    if (!tbody) return;
    tbody.innerHTML = data.map((idea, i) => `<tr>
        <td><strong>#${idea.id}</strong></td>
        <td>${idea.title}</td>
        <td>${idea.category}</td>
        <td>${idea.by}</td>
        <td><strong style="color:#7c3aed;">▲ ${idea.votes}</strong></td>
        <td><span style="background:${idea.status==='approved'?'#d1fae5':'#fef3c7'};color:${idea.status==='approved'?'#065f46':'#92400e'};padding:3px 10px;border-radius:50px;font-size:0.78rem;font-weight:600;">${idea.status==='approved'?'✅ Approved':'⏳ Pending'}</span></td>
        <td style="display:flex;gap:6px;">
            <button class="adm-action-btn approve-btn" onclick="approveIdea(${idea.id},this)">✅ Approve</button>
            <button class="adm-action-btn reject-btn"  onclick="rejectIdea(${idea.id},this)">❌ Reject</button>
        </td>
    </tr>`).join('');
}

function populateUsersTable() {
    const tbody = document.getElementById('admin-users-tbody');
    if (!tbody) return;
    tbody.innerHTML = users.map((u, i) => `<tr>
        <td><strong>#${i+1}</strong></td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td><span style="color:#2563eb;font-weight:700;">0</span></td>
        <td style="color:#64748b;font-size:0.82rem;">Today</td>
        <td><span style="background:#d1fae5;color:#065f46;padding:3px 10px;border-radius:50px;font-size:0.78rem;font-weight:600;">✅ Active</span></td>
    </tr>`).join('');
}

// ===================== ADMIN ACTIONS =====================
function updateIssueStatus(select, id) {
    const iss = adminIssues.find(i => i.id === id);
    if (iss) {
        iss.status = select.value;
        select.style.color = select.value==='resolved'?'#065f46':select.value==='progress'?'#1e40af':'#92400e';
        // Update overview stats
        const pending  = adminIssues.filter(i=>i.status==='pending').length;
        const progress = adminIssues.filter(i=>i.status==='progress').length;
        const resolved = adminIssues.filter(i=>i.status==='resolved').length;
        document.getElementById('adm-stat-pending').textContent  = pending;
        document.getElementById('adm-stat-progress').textContent = progress;
        document.getElementById('adm-stat-resolved').textContent = resolved;
        showNotification('✅ Status updated to: ' + select.value, 'success');
    }
}

function deleteAdminIssue(id, btn) {
    const idx = adminIssues.findIndex(i => i.id === id);
    if (idx > -1) {
        adminIssues.splice(idx, 1);
        btn.closest('tr').remove();
        document.getElementById('adm-stat-issues').textContent = adminIssues.length;
        showNotification('🗑️ Issue removed!', 'success');
    }
}

function approveIdea(id, btn) {
    const idea = adminIdeas.find(i => i.id === id);
    if (idea) { idea.status = 'approved'; populateIdeasTable(adminIdeas); showNotification('✅ Idea approved!','success'); }
}

function rejectIdea(id, btn) {
    const idx = adminIdeas.findIndex(i => i.id === id);
    if (idx > -1) { adminIdeas.splice(idx,1); populateIdeasTable(adminIdeas); showNotification('❌ Idea rejected & removed!','success'); }
}

function filterAdminIssues(query) {
    const rows = document.querySelectorAll('#admin-issues-tbody tr');
    rows.forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(query.toLowerCase()) ? '' : 'none';
    });
}

function filterByStatus(status, btn) {
    document.querySelectorAll('.af-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const rows = document.querySelectorAll('#admin-issues-tbody tr');
    rows.forEach(row => {
        row.style.display = (status === 'all' || row.getAttribute('data-status') === status) ? '' : 'none';
    });
}

// Add Enter key support for admin login
document.querySelectorAll('#admin-form input').forEach(i =>
    i.addEventListener('keydown', e => { if (e.key==='Enter') handleAdminLogin(); }));

// ===== FIXED ADMIN LOGIN =====
function handleAdminLogin() {
    const emailEl = document.getElementById('admin-email');
    const passEl  = document.getElementById('admin-pass');
    const email   = emailEl ? emailEl.value.trim() : '';
    const pass    = passEl  ? passEl.value.trim()  : '';
    document.querySelectorAll('.err-msg').forEach(e => e.classList.remove('show'));
    if (!email || !email.includes('@')) {
        const ae = document.getElementById('ae-err'); if (ae) ae.classList.add('show'); return;
    }
    if (email !== ADMIN_EMAIL || pass !== ADMIN_PASSWORD) {
        const ap = document.getElementById('ap-err'); if (ap) ap.classList.add('show'); return;
    }
    openAdminDashboard();
}

function openAdminDashboard() {
    document.getElementById('auth-page').style.display       = 'none';
    document.getElementById('main-site').style.display       = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    populateAdminTables();
    window.scrollTo(0, 0);
}
