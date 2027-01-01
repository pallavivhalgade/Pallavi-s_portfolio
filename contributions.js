(() => {
  "use strict";
  const root = document.querySelector("#github-activity");
  if (!root) return;
  const bundled = "./assets/github-contributions.json";
  const live = "https://raw.githubusercontent.com/pallavivhalgade/Pallavi-s_portfolio/main/assets/github-contributions.json";
  const $ = id => root.querySelector("#" + id);
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  let displayed = null;
  function valid(data) {
    if (!data || data.login !== "pallavivhalgade" || !Array.isArray(data.days) || data.days.length !== 365 ||
        !Number.isFinite(Date.parse(data.refreshed_at)) || !isoDate.test(data.start) || !isoDate.test(data.end)) return false;
    if (data.days[0].date !== data.start || data.days.at(-1).date !== data.end) return false;
    let count = 0, active = 0, previous = null;
    for (const day of data.days) {
      if (!isoDate.test(day.date) || !Number.isInteger(day.count) || day.count < 0 ||
          !Number.isInteger(day.level) || day.level < 0 || day.level > 4 || (day.count === 0) !== (day.level === 0)) return false;
      const stamp = Date.parse(day.date + "T00:00:00Z");
      if (!Number.isFinite(stamp) || (previous !== null && stamp - previous !== 86400000)) return false;
      previous = stamp; count += day.count; active += day.count > 0 ? 1 : 0;
    }
    return count === data.total && active === data.active_days;
  }
  const format = (date, month = "short") => new Date(date + "T00:00:00Z").toLocaleDateString("en", {month, day:"numeric", year:"numeric", timeZone:"UTC"});
  const dateFormat = new Intl.DateTimeFormat("en", {month:"short", day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZone:"UTC",timeZoneName:"short"});
  function render(data, source) {
    if (!valid(data)) return false;
    if (displayed && Date.parse(data.refreshed_at) < Date.parse(displayed.refreshed_at)) return false;
    displayed = data;
    $("contribution-total").textContent = new Intl.NumberFormat("en").format(data.total);
    $("contribution-active").textContent = data.active_days;
    $("contribution-range").textContent = format(data.start) + " – " + format(data.end);
    const age = Date.now() - Date.parse(data.refreshed_at);
    const qualified = source === "live" ? "Latest published snapshot" : "Bundled snapshot";
    $("contribution-updated").textContent = qualified + " · refreshed " + dateFormat.format(new Date(data.refreshed_at)) +
      (age > 48 * 3600000 ? " · may be stale" : "");
    const grid=$("contribution-grid"), months=$("contribution-months"), offset=new Date(data.start+"T00:00:00Z").getUTCDay();
    const weeks=Math.ceil((offset+data.days.length)/7);
    grid.style.setProperty("--weeks",weeks); months.style.setProperty("--weeks",weeks);
    grid.replaceChildren(); months.replaceChildren();
    grid.setAttribute("aria-label", data.total + " contributions publicly displayed across the last 365 recorded days");
    const used=new Set();
    data.days.forEach((day,index) => {
      const position=offset+index, column=Math.floor(position/7)+1, row=position%7+1;
      const square=document.createElement("span"); square.className="contribution-cell";square.dataset.level=day.level;
      square.style.gridColumn=column;square.style.gridRow=row;
      const label=day.count+" "+(day.count===1?"contribution":"contributions")+" on "+format(day.date,"long");
      square.title=label; square.setAttribute("role","img"); square.setAttribute("aria-label",label);grid.append(square);
      const month=day.date.slice(0,7);
      if(!used.has(month)) {
        used.add(month); const m=document.createElement("span");m.style.gridColumn=column;
        m.textContent=new Date(day.date+"T00:00:00Z").toLocaleDateString("en",{month:"short",timeZone:"UTC"});months.append(m);
      }
    });
    $("contribution-visual").hidden=false;
    return true;
  }
  async function fetchData(path) {
    const response = await fetch(path,{cache:"no-store", credentials:"omit", referrerPolicy:"no-referrer"});
    if (!response.ok) throw new Error("GitHub data unavailable");
    const data=await response.json();if(!valid(data))throw new Error("Invalid contribution snapshot");
    return data;
  }
  (async () => {
    try{render(await fetchData(bundled),"bundled");}catch{}
    try{render(await fetchData(live),"live");}catch{
      if(!displayed)$("contribution-updated").textContent="Activity unavailable right now. View the current public calendar on GitHub.";
    }
  })();
})();

