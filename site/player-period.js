// Result rows retain their indices into the original snapshot's event array.
function playerSnapshotForPeriod(seed, dates, period) {
  if (!period.active) return seed;
  const indices = new Set();
  const events = seed.events.filter((event, index) => {
    if (!period.includes(dates[index])) return false;
    indices.add(index);
    return true;
  });
  const players = [];
  for (const player of seed.players) {
    const results = player.results.filter(row => indices.has(row[0]));
    if (results.length) players.push({...player, results});
  }
  return {...seed, events, players};
}

function initPlayerPeriod(dates, onChange) {
  const controls = document.getElementById('player-period');
  controls.innerHTML = `
    <label>Период статистики<select id="period-preset"><option value="all">За всё время</option></select></label>
    <label>С<input id="period-from" type="date"></label>
    <label>По<input id="period-to" type="date"></label>
    <p id="period-error" role="status"></p>`;
  const preset = document.getElementById('period-preset');
  const from = document.getElementById('period-from');
  const to = document.getElementById('period-to');
  const error = document.getElementById('period-error');
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  const currentYear = today().slice(0, 4);
  const years = new Set([currentYear, ...dates.filter(Boolean).map(date => date.slice(0, 4))]);
  for (const year of [...years].sort().reverse()) {
    preset.add(new Option(year === currentYear ? `${year} · с начала года` : year, year));
  }
  preset.add(new Option('Свой период', 'custom'));

  const displayDate = iso => iso.split('-').reverse().join('.');
  let start = '', end = '';
  const period = {
    get active() { return Boolean(start || end); },
    includes(date) {
      return !this.active || Boolean(date && (!start || date >= start) && (!end || date <= end));
    },
    get label() {
      return [start && 'с ' + displayDate(start), end && 'по ' + displayDate(end)].filter(Boolean).join(' ');
    }
  };
  function apply() {
    start = from.value;
    end = to.value;
    const reversed = Boolean(start && end && start > end);
    error.textContent = reversed ? 'Начало периода должно быть раньше окончания или в тот же день.' : '';
    to.setAttribute('aria-invalid', String(reversed));
    onChange();
  }
  preset.addEventListener('change', () => {
    const all = preset.value === 'all';
    const year = preset.value === 'custom' ? currentYear : preset.value;
    from.value = all ? '' : year + '-01-01';
    to.value = all ? '' : year === currentYear ? today() : year + '-12-31';
    apply();
  });
  function edit(event) {
    if (event.target === from && from.value && !to.value) to.value = today();
    preset.value = from.value || to.value ? 'custom' : 'all';
    apply();
  }
  from.addEventListener('change', edit);
  to.addEventListener('change', edit);
  return period;
}
