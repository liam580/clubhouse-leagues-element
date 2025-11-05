// /leagues-element.js
// Renders your Clubhouse Leagues app as <clubhouse-leagues> (no iframe).
// Works inside Optix Canvas and on your Wix site (production URL).

(function () {
  const TAG = 'clubhouse-leagues';
  if (customElements.get(TAG)) return; // avoid double-define

  // External deps (Vue is injected by Optix Canvas; we also provide a CDN fallback)
  const VUE_CDN = 'https://cdn.jsdelivr.net/npm/vue@2/dist/vue.min.js';
  const OPTIX_CSS = 'https://api.optixapp.com/ui-kit/optix-ui-kit.min.css';
  const OPTIX_JS  = 'https://api.optixapp.com/ui-kit/optix-ui-kit.min.js';

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if ([...document.scripts].some(s => (s.src || '').endsWith(src) || s.src === src)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  function loadStylesheetOnce(href) {
    if ([...document.querySelectorAll('link[rel="stylesheet"]')].some(l => l.href === href)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  class ClubhouseLeagues extends HTMLElement {
    async connectedCallback() {
      // mount container
      this.style.display = 'block';
      this.style.minHeight = '100vh';

      // inject styles specific to the element (your original <style> moved here)
      const style = document.createElement('style');
      style.textContent = `
        * { box-sizing: border-box; }
        body { margin: 0; padding: 0; } /* harmless if inside Wix; page already has its own body */
        :root { --clubhouse-green: #1a4d2e; }
        .container { max-width: 600px; margin: 0 auto; background: #f5f5f5; min-height: 100vh; padding-bottom: 20px; }
        body, .container, .page-header, .league-list, .options-container, .checkout-content { background: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
        .page-header { background: white; padding: 20px 16px 16px 16px; border-bottom: 1px solid #e0e0e0; }
        .page-title { font-size: 28px; font-weight: 600; margin: 0 0 4px 0; }
        .page-subtitle { font-size: 15px; color: #666; margin: 0; }
        .league-list { padding: 16px; }
        .league-card { background: white; border-radius: 12px; margin-bottom: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08); transition: all 0.2s; cursor: pointer; }
        .league-card:active { transform: scale(0.98); }
        .league-card-inner { padding: 16px; display: flex; align-items: center; gap: 12px; }
        .league-icon { width: 56px; height: 56px; background: var(--clubhouse-green); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; color: #fff; }
        .league-content { flex: 1; }
        .league-tag { display: inline-block; background: #f0f0f0; color: #666; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
        .league-title { font-size: 17px; font-weight: 600; margin: 0 0 4px 0; color: #000; }
        .league-meta { color: #666; font-size: 14px; }
        .chevron { color: #ccc; font-size: 20px; }
        .options-view, .checkout-view { display: none; }
        .options-view.active, .checkout-view.active { display: block; }
        .back-nav { background: white; padding: 12px 16px; border-bottom: 1px solid #e0e0e0; display: flex; align-items: center; gap: 8px; cursor: pointer; }
        .back-nav:active { background: #f5f5f5; }
        .back-icon { font-size: 24px; color: var(--clubhouse-green); }
        .back-text { font-size: 17px; color: var(--clubhouse-green); }
        .league-detail-header { background: white; padding: 20px 16px; border-bottom: 1px solid #e0e0e0; }
        .league-detail-title { font-size: 24px; font-weight: 600; margin: 0 0 8px 0; color: var(--clubhouse-green); }
        .league-detail-meta { font-size: 15px; color: #666; }
        .options-container, .checkout-content { padding: 16px; }
        .option-card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); cursor: pointer; transition: all 0.2s; border: 2px solid transparent; }
        .option-card:active { transform: scale(0.98); border-color: var(--clubhouse-green); }
        .option-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .option-title { font-size: 18px; font-weight: 600; color: #000; }
        .option-price { font-size: 24px; font-weight: 700; color: var(--clubhouse-green); }
        .option-description { color: #666; font-size: 14px; line-height: 20px; margin: 0; }
        .checkout-header { background: white; padding: 20px 16px; border-bottom: 1px solid #e0e0e0; }
        .checkout-title { font-size: 24px; font-weight: 600; margin: 0; }
        .checkout-subtitle { font-size: 14px; color: #666; margin: 4px 0 0 0; }
        .team-input-section { background: white; border-radius: 12px; padding: 16px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
        .team-input-section label { display: block; font-weight: 600; margin-bottom: 8px; font-size: 15px; }
        .team-input-section input { width: 100%; padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 16px; font-family: inherit; background: #fafafa; }
        .team-input-section input:focus { outline: none; border-color: var(--clubhouse-green); background: white; }
        .summary-card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
        .summary-item { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
        .summary-item:last-child { border-bottom: none; }
        .item-name { font-weight: 500; font-size: 16px; }
        .item-details { font-size: 13px; color: #666; margin-top: 4px; }
        .item-price { font-size: 16px; font-weight: 600; }
        .summary-total { display: flex; justify-content: space-between; padding-top: 16px; margin-top: 12px; border-top: 2px solid #e0e0e0; }
        .total-label { font-size: 18px; font-weight: 600; }
        .total-price { font-size: 24px; font-weight: 700; color: var(--clubhouse-green); }
        .info-card { background: #f0f7f4; border-left: 3px solid var(--clubhouse-green); border-radius: 8px; padding: 16px; margin-bottom: 12px; }
        .info-card-title { font-weight: 600; margin-bottom: 4px; color: var(--clubhouse-green); }
        .info-card-text { font-size: 14px; color: #333; line-height: 20px; margin: 0; }
        .reserve-button-container { padding: 0 16px 20px 16px; }
        .reserve-button { width: 100%; background: var(--clubhouse-green); color: white; padding: 16px; border: none; border-radius: 12px; font-size: 17px; font-weight: 600; cursor: pointer; font-family: inherit; transition: all 0.2s; }
        .reserve-button:active:not(:disabled) { transform: scale(0.98); background: #143d23; }
        .reserve-button:disabled { background: #ccc; cursor: not-allowed; }
        .reserve-info { font-size: 14px; margin-top: 8px; text-align: center; color: white; }
        .loading { text-align: center; padding: 40px; color: #666; }
        .toast { position: fixed; top: 18px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.85); color: #fff; padding: 10px 14px; border-radius: 8px; z-index: 9999; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
      `;
      this.appendChild(style);

      // inject markup (your original <body> content)
      this.innerHTML += `
        <div id="app">
          <div class="loading">
            <div style="font-size: 24px; margin-bottom: 10px;">⏳</div>
            <div>Loading Clubhouse Leagues...</div>
            <div style="font-size: 12px; margin-top: 10px; color: #999;">Opening in Optix...</div>
          </div>
          <div v-if="toast" class="toast" role="alert">{{ toast }}</div>
          <div v-if="!ready" class="loading">
            <div style="font-size: 24px; margin-bottom: 10px;">⏳</div>
            <div>Loading Clubhouse Leagues...</div>
            <div style="font-size: 12px; margin-top: 10px; color: #999;">If this persists, please refresh or contact support.</div>
          </div>

          <div v-else-if="error" class="loading" style="color: #d00;">
            <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
            <div style="font-weight: bold; margin-bottom: 10px;">Error Loading App</div>
            <div style="font-size: 14px; line-height: 1.5;">{{ error }}</div>
          </div>

          <div v-else class="container">
            <div v-show="currentView === 'list'">
              <div class="page-header">
                <h1 class="page-title">Clubhouse Leagues</h1>
                <p class="page-subtitle">Choose your league to get started</p>
              </div>
              <div class="league-list">
                <div class="league-card" v-for="lg in leagues" :key="lg.id" @click="selectLeague(lg)" role="button" tabindex="0" @keydown.enter="selectLeague(lg)" @keydown.space.prevent="selectLeague(lg)">
                  <div class="league-card-inner">
                    <div class="league-icon">🏌️</div>
                    <div class="league-content">
                      <div class="league-tag">{{ lg.segment }}</div>
                      <div class="league-title">{{ lg.name }}</div>
                      <div class="league-meta">{{ lg.night }} • 6:00 - 8:00 PM</div>
                    </div>
                    <div class="chevron">›</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="options-view" :class="{active: currentView === 'options'}">
              <div class="back-nav" @click="currentView = 'list'" role="button" tabindex="0" @keydown.enter="currentView = 'list'" @keydown.space.prevent="currentView = 'list'" aria-label="Back to list">
                <span class="back-icon">‹</span>
                <span class="back-text">Back</span>
              </div>
              <div class="league-detail-header" v-if="selectedLeague">
                <h1 class="league-detail-title">{{ selectedLeague.name }}</h1>
                <p class="league-detail-meta">{{ selectedLeague.segment }} • {{ selectedLeague.night }} • 6:00 - 8:00 PM</p>
              </div>
              <div class="options-container">
                <div class="option-card" @click="selectOption('team')" role="button" tabindex="0" @keydown.enter="selectOption('team')" @keydown.space.prevent="selectOption('team')" aria-label="Select full team option">
                  <div class="option-header">
                    <div class="option-title">Full Team</div>
                    <div class="option-price">$320</div>
                  </div>
                  <p class="option-description">Register your complete team of 4 players. Perfect for groups who want to play together!</p>
                </div>

                <div class="option-card" @click="selectOption('individual')" role="button" tabindex="0" @keydown.enter="selectOption('individual')" @keydown.space.prevent="selectOption('individual')" aria-label="Select individual option">
                  <div class="option-header">
                    <div class="option-title">Meet New Friends!</div>
                    <div class="option-price">$80</div>
                  </div>
                  <p class="option-description">Sign up as an individual player. We'll match you with other players to form a team.</p>
                </div>
              </div>
            </div>

            <div class="checkout-view" :class="{active: currentView === 'checkout'}">
              <div class="back-nav" @click="currentView = 'options'" role="button" tabindex="0" @keydown.enter="currentView = 'options'" @keydown.space.prevent="currentView = 'options'" aria-label="Back to options">
                <span class="back-icon">‹</span>
                <span class="back-text">Back</span>
              </div>
              <div class="checkout-header">
                <h2 class="checkout-title">Order Summary</h2>
                <p class="checkout-subtitle">Available Credits: $0</p>
              </div>
              <div class="checkout-content">
                <div class="team-input-section" v-if="selectedOption === 'team'">
                  <label>Team Name *</label>
                  <input v-model="teamName" type="text" placeholder="Enter your team name" @keyup.enter="reserve"/>
                </div>
                <div class="info-card" v-if="selectedOption === 'individual'">
                  <div class="info-card-title">Note</div>
                  <p class="info-card-text">You'll be assigned to a team soon after registration. We'll notify you once your team is complete!</p>
                </div>
                <div class="summary-card" v-if="selectedLeague">
                  <div class="summary-item">
                    <div>
                      <div class="item-name">{{ selectedLeague.name }}</div>
                      <div class="item-details">
                        {{ selectedLeague.segment }}<br>
                        {{ selectedLeague.night }}, 6:00 - 8:00 PM
                      </div>
                    </div>
                    <div class="item-price">\${{ selectedOption === 'team' ? '320' : '80' }}</div>
                  </div>
                </div>
                <div class="summary-card">
                  <div class="summary-item">
                    <div>Subtotal</div>
                    <div>\${{ selectedOption === 'team' ? '320' : '80' }}</div>
                  </div>
                  <div class="summary-total">
                    <div class="total-label">Total</div>
                    <div class="total-price">\${{ selectedOption === 'team' ? '320' : '80' }}</div>
                  </div>
                </div>
                <div class="reserve-button-container">
                  <button class="reserve-button" type="button" @click="reserve" :disabled="loading || (selectedOption === 'team' && !teamName)">
                    <div>{{ loading ? 'Processing...' : 'Reserve' }}</div>
                    <div class="reserve-info">{{ selectedOption === 'team' ? '4 people / $320' : '1 person / $80' }}</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // global error guards
      window.onerror = (msg, url, line, col, error) => {
        console.error('🔴 Global error:', { msg, url, line, col, error });
        const appNode = this.querySelector('#app');
        if (appNode) {
          appNode.innerHTML = `
            <div class="loading" style="color:#d00">
              <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
              <div style="font-weight: bold; margin-bottom: 10px;">Error</div>
              <div style="font-size: 14px; line-height: 1.5;">${String(msg)}</div>
              <div style="font-size: 12px; color: #666; margin-top: 8px;">Line ${line || ''}</div>
            </div>`;
        }
        return false;
      };
      window.onunhandledrejection = (event) => {
        console.error('🔴 Unhandled promise rejection:', event?.reason);
        const appNode = this.querySelector('#app');
        if (appNode) {
          appNode.innerHTML = `
            <div class="loading" style="color:#d00">
              <div style="font-size: 24px; margin-bottom: 10px;">⚠️</div>
              <div style="font-weight: bold; margin-bottom: 10px;">Error</div>
              <div style="font-size: 14px; line-height: 1.5;">${(event?.reason && event.reason.message) || 'Unknown error'}</div>
            </div>`;
        }
      };

      // Ensure Optix CSS/JS present; ensure Vue present (Canvas usually injects Vue already)
      loadStylesheetOnce(OPTIX_CSS);
      try { await loadScriptOnce(OPTIX_JS); } catch (_) {}

      // Wait for Vue, fallback to CDN if missing
      if (!window.Vue) {
        try { await loadScriptOnce(VUE_CDN); } catch (e) { console.error('Vue load failed', e); }
      }

      // Boot the Vue app (your original logic, slightly adapted to scope to this element)
      await this.bootApp();
    }

    async bootApp() {
      const root = this.querySelector('#app');
      if (!root) throw new Error('No #app element found');

      const waitFor = (fn, name, ms = 15000, step = 120) => {
        const t0 = Date.now();
        let lastLog = 0;
        return new Promise(r => {
          (function tick() {
            const now = Date.now();
            try { if (fn()) { console.log(`✅ ${name} found`); return r(true); } } catch(e){ console.warn(`⚠️ Error checking ${name}`, e); }
            if (now - t0 >= ms) { console.error(`❌ Timeout waiting for ${name}`); return r(false); }
            if (now - lastLog > 2000) { console.log(`⏳ Still waiting for ${name}… (${Math.round((now - t0)/1000)}s)`); lastLog = now; }
            setTimeout(tick, step);
          })();
        });
      };

      console.log('🟢 Starting Clubhouse Leagues (Custom Element)…');

      // Wait for Vue & Optix SDK
      if (!await waitFor(() => window.Vue, 'Vue', 15000)) {
        throw new Error('Vue not found - please ensure this runs in Optix app or Vue loaded');
      }
      if (!await waitFor(() => window.$optix && window.$optix.graphQL, '$optix.graphQL', 15000)) {
        throw new Error('Optix SDK not found - open from the Optix mobile app / canvas');
      }

      // Create Vue app
      window._clubhouseVue = new Vue({
        el: root,
        data() {
          return {
            ready: false,
            error: null,
            loading: false,
            currentView: 'list',
            selectedLeague: null,
            selectedOption: null,
            teamName: '',
            me: null,
            toast: null,

            // ⚠️ IDs: keep same for now. If you later switch to "product purchases",
            // we can add a PRODUCT_IDS map and toggle the mutation.
            RESOURCE_IDS: {
              individual: '616036',
              team: '616036'
            },

            leagues: [
              { id:'lg_women',  name:"Women's League",     segment:'All Handicaps',      night:'Monday' },
              { id:'lg_men_b',  name:"Men\'s Beginner",    segment:'Men (Beginner)',     night:'Tuesday' },
              { id:'lg_adv',    name:'Adv/Intermediate',   segment:'Mixed (Adv/Int)',    night:'Wednesday' }
            ]
          };
        },

        async mounted() {
          console.log('=== VUE APP MOUNTED ===');
          console.log('URL:', window.location.href);
          console.log('User Agent:', navigator.userAgent);

          console.log('⏳ Waiting for $optix…');
          const ok = await (async () => {
            const t0 = Date.now();
            while (Date.now() - t0 < 15000) {
              if (this.$optix) return true;
              await new Promise(res => setTimeout(res, 120));
            }
            return false;
          })();

          if (!ok) {
            const msg = 'Unable to connect to Optix. Please open this from the Optix mobile app.';
            console.error('❌ FAILED:', msg);
            this.error = msg;
            this.ready = true;
            return;
          }

          console.log('✓ $optix available');
          try {
            const meQuery = `query {
              me {
                user { id email firstName lastName }
                account { member { id } }
              }
            }`;
            const result = await this.$optix.graphQL(meQuery);
            console.log('User query result:', result);

            if (!result?.data?.me?.user?.id || !result?.data?.me?.account?.member?.id) {
              throw new Error('Incomplete user data');
            }

            this.me = Object.assign({}, result.data.me.user, {
              memberId: result.data.me.account.member.id
            });
            console.log('✓ User loaded:', this.me.email, 'ID:', this.me.id, 'Member ID:', this.me.memberId);
          } catch (e) {
            console.error('❌ Failed to load user:', e);
            this.error = 'Could not load user from Optix.';
          }

          this.ready = true;
        },

        methods: {
          showAlert(msg, dur = 4000) {
            this.toast = msg;
            if (this._toastTimeout) clearTimeout(this._toastTimeout);
            this._toastTimeout = setTimeout(() => { this.toast = null; }, dur);
          },
          selectLeague(league) { this.selectedLeague = league; this.currentView = 'options'; },
          selectOption(option) { this.selectedOption = option; this.currentView = 'checkout'; },

          // You said there isn’t a real “time slot”; we still provide a harmless window
          // so bookingsCommit has start/end (Optix requires them). It picks the next league night 6–8pm.
          getNextSessionWindow(night) {
            const dayIndex = { sunday:0,monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6 };
            const targetDay = night ? dayIndex[night.toLowerCase()] : undefined;
            if (typeof targetDay !== 'number') throw new Error(`Unknown league night: ${night}`);

            const now = new Date();
            const start = new Date(now);
            let diff = (targetDay - now.getDay() + 7) % 7;
            if (diff === 0) {
              const sameDayStart = new Date(start); sameDayStart.setHours(18,0,0,0);
              if (sameDayStart <= now) diff = 7;
            }
            start.setDate(start.getDate() + diff);
            start.setHours(18,0,0,0);
            const end = new Date(start); end.setHours(20,0,0,0);
            return { start, end };
          },

          async reserve() {
            if (this.loading) return;
            if (this.selectedOption === 'team' && !String(this.teamName || '').trim()) {
              this.showAlert('Please enter a team name'); return;
            }
            if (!this.me?.id) { this.showAlert('Please log in to the Optix app first'); return; }

            this.loading = true;
            const resourceId = this.RESOURCE_IDS[this.selectedOption];

            try {
              if (!this.selectedLeague?.night) throw new Error('League schedule is missing');

              const { start, end } = this.getNextSessionWindow(this.selectedLeague.night);
              const title = this.selectedOption === 'team'
                ? `${this.teamName} - ${this.selectedLeague.name}`
                : `Individual - ${this.selectedLeague.name}`;

              // === BOOKING FLOW (current)
              const mutation = `
                mutation CreateBooking($input: BookingSetInput!) {
                  bookingsCommit(input: $input) {
                    booking_session_id
                    bookings { booking_id reference }
                  }
                }
              `;
              const variables = {
                input: {
                  account: { member_id: this.me.memberId },
                  owner_user_id: this.me.id,
                  bookings: [{
                    resource_ids: [resourceId],
                    start_timestamp: Math.floor(start.getTime() / 1000),
                    end_timestamp: Math.floor(end.getTime() / 1000),
                    note: title,
                    payment: { charge: "NOW" }
                  }]
                }
              };

              if (!this.$optix?.graphQL) throw new Error('Optix not ready - open in Optix app');

              const result = await this.$optix.graphQL(mutation, variables);
              console.log('FULL RESPONSE:', result);

              const errors = result?.errors || result?.data?.errors;
              if (errors?.length) {
                const first = errors[0] || {};
                throw new Error(first.message || 'Booking failed');
              }

              const booking = result?.data?.bookingsCommit?.bookings?.[0];
              if (!booking?.reference) throw new Error('No booking reference returned');

              this.showAlert('Success! Booking confirmed. Reference: ' + booking.reference);
              this.currentView = 'list';
              this.selectedLeague = null;
              this.selectedOption = null;
              this.teamName = '';
            } catch (err) {
              console.error('Error:', err);
              this.showAlert('Booking failed: ' + (err?.message || String(err)));
            } finally {
              this.loading = false;
            }
          }
        }
      });

      // Optional in-page debug panel (enable with ?debug=1 in the URL)
      (function () {
        const href = String(window.location.href || '');
        const qHas = (s) => s.indexOf('debug=1') !== -1 || /[?&#]debug\b/i.test(s);
        let debugEnabled = qHas(href);
        try { if (!debugEnabled) debugEnabled = localStorage.getItem('clubhouse-leagues-debug') === '1'; } catch(_){}
        if (!debugEnabled) return;
        try { localStorage.setItem('clubhouse-leagues-debug', '1'); } catch(_){}

        const box = document.createElement('div');
        box.style.cssText = `
          position:fixed;inset:auto 8px 8px 8px;max-height:45vh;overflow:auto;
          font:12px/1.4 -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif;
          background:#0b0b0c; color:#e6e6e6; border:1px solid #333; border-radius:8px; padding:10px; z-index:999999;
        `;
        box.innerHTML = '<b>Debug</b> — logs + probes will appear here.';
        document.body.appendChild(box);
        const log = (label, data) => {
          const pre = document.createElement('pre');
          pre.style.whiteSpace = 'pre-wrap'; pre.style.margin = '6px 0 0';
          pre.textContent = `[${new Date().toLocaleTimeString()}] ${label}\n` + (typeof data === 'string' ? data : JSON.stringify(data, null, 2));
          box.appendChild(pre); box.scrollTop = box.scrollHeight;
        };
        ['log','warn','error'].forEach(fn => {
          const orig = console[fn].bind(console);
          console[fn] = (...args) => { orig(...args); log(fn.toUpperCase(), args.length===1?args[0]:args); };
        });

        (async () => {
          const wait = (pred, ms=15000) => new Promise(r=>{
            const t0=Date.now(), iv=setInterval(()=>{ if(pred()){clearInterval(iv);r(true);} else if(Date.now()-t0>ms){clearInterval(iv);r(false);} },250);
          });
          log('INFO','Debug mode enabled (?debug=1). Running probes…');
          const hasOptix = await wait(()=> !!window.$optix);
          log('RESULT',{ hasOptix });
          if (hasOptix && typeof window.$optix.graphQL === 'function') {
            try { log('GQL PING', await window.$optix.graphQL('query{ __typename }')); } catch(e){ log('GQL PING ERROR', String(e)); }
            try { log('GQL ME', await window.$optix.graphQL('query{ me { user { id email } account { member { id } } } }')); } catch(e){ log('GQL ME ERROR', String(e)); }
          } else { log('WARN', '$optix.graphQL not available.'); }
          try { const res = await fetch('https://api.optixapp.com/health'); log('FETCH /health', { status: res.status, ok: res.ok }); } catch(e){ log('FETCH /health ERROR', String(e)); }
          try { const res = await fetch('https://httpbin.org/html'); log('FETCH httpbin/html', { status: res.status, ok: res.ok }); } catch(e){ log('FETCH httpbin/html ERROR', String(e)); }
          if (hasOptix && typeof window.$optix.graphQL === 'function') {
            try { const schema = await window.$optix.graphQL('query{ __type(name:"Mutation"){ fields{ name } } }'); log('GQL MUTATIONS', schema); } catch(e){ log('GQL MUTATIONS ERROR', String(e)); }
          }
        })();
      })();
    }
  }

  customElements.define(TAG, ClubhouseLeagues);
})();
