    (function(){
      const LS_PREFIX = 'sql-check-';
      const checklist = document.getElementById('checklist');
      const progressFill = document.getElementById('progressFill');
      const progressPercent = document.getElementById('progressPercent');
      const exportBtn = document.getElementById('exportBtn');
      const importBtn = document.getElementById('importBtn');
      const resetBtn = document.getElementById('resetBtn');
      const importFile = document.getElementById('importFile');

      function allCheckboxes(){ return Array.from(checklist.querySelectorAll('input[type="checkbox"]')); }

      function idForCheckbox(cb){
        const li = cb.closest('li');
        return li ? li.dataset.id || null : null;
      }

      function saveState(key, val){
        if(!key) return;
        try { localStorage.setItem(LS_PREFIX + key, val ? '1' : '0'); } catch(e){}
      }
      function loadState(key){
        if(!key) return false;
        return localStorage.getItem(LS_PREFIX + key) === '1';
      }

      // Restore state & attach listeners
      allCheckboxes().forEach(cb => {
        const id = idForCheckbox(cb);
        if(id && loadState(id)){
          cb.checked = true;
          cb.closest('li').classList.add('completed');
        }
        cb.addEventListener('change', () => {
          const li = cb.closest('li');
          const is = cb.checked;
          if(is) li.classList.add('completed'); else li.classList.remove('completed');
          if(id) saveState(id, is);
          updateProgress();
        });
      });

      function updateProgress(){
        const cbs = allCheckboxes();
        const total = cbs.length;
        const done = cbs.filter(c => c.checked).length;
        const pct = total ? Math.round((done/total)*100) : 0;
        progressFill.style.width = pct + '%';
        progressPercent.textContent = pct + '%';
      }
      updateProgress();

      // Export
      exportBtn.addEventListener('click', ()=>{
        const data = {};
        allCheckboxes().forEach(cb => {
          const id = idForCheckbox(cb);
          if(id) data[id] = !!cb.checked;
        });
        const blob = new Blob([JSON.stringify({progress:data}, null, 2)], {type:'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'sql-progress.json';
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      });

      // Import
      importBtn.addEventListener('click', ()=> importFile.click());
      importFile.addEventListener('change', (e) => {
        const f = e.target.files[0];
        if(!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          try{
            const parsed = JSON.parse(reader.result);
            if(parsed && parsed.progress){
              Object.entries(parsed.progress).forEach(([id, val])=>{
                const li = checklist.querySelector(`[data-id="${id}"]`);
                if(li){
                  const cb = li.querySelector('input[type="checkbox"]');
                  if(cb){ cb.checked = !!val; if(val) li.classList.add('completed'); else li.classList.remove('completed'); saveState(id, !!val); }
                }
              });
              updateProgress();
              alert('Progress imported.');
            } else {
              alert('Invalid progress file.');
            }
          } catch(err){
            alert('Failed to parse file.');
          }
        };
        reader.readAsText(f);
        importFile.value = '';
      });

      // Reset
      resetBtn.addEventListener('click', ()=>{
        if(!confirm('Reset all progress?')) return;
        allCheckboxes().forEach(cb => {
          const id = idForCheckbox(cb);
          if(id) localStorage.removeItem(LS_PREFIX + id);
          cb.checked = false;
          const li = cb.closest('li');
          if(li) li.classList.remove('completed');
        });
        updateProgress();
      });

      // Keyboard: focus '/'
      document.addEventListener('keydown', (e) => {
        if(e.key === '/' && document.activeElement.tagName !== 'INPUT') {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

      // Sync across tabs
      window.addEventListener('storage', () => {
        allCheckboxes().forEach(cb => {
          const id = idForCheckbox(cb);
          if(id){
            const val = loadState(id);
            cb.checked = val;
            const li = cb.closest('li');
            if(val) li.classList.add('completed'); else li.classList.remove('completed');
          }
        });
        updateProgress();
      });
    })();