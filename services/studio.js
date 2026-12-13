(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const menu = $('#menu');
  const menuButton = $('.menu-btn');
  function showMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.classList.toggle('open', open);
  }
  menuButton.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menuButton.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      showMenu(false);
      menuButton.focus();
    }
  });

  // A project can be opened from the feature, the portfolio, or a shared link.
  const cases = {
    returns: {
      text: 'We built Returns Portal so Wix stores can handle exchanges in one place. Follow a shopper swapping a medium shirt for a large, from the first request to the store’s review.',
      market: 'Wix App Market',
      url: 'https://www.wix.com/app-market/creet-returns-portal',
      page: 'https://creet.in/returns-portal/',
      screens: [
        ['Shopper', 'assets/shopper.png', 'The shopper looks up the order by email and order number, selects the shirt and chooses a new size.'],
        ['Store owner', 'assets/exchange.png', 'Staff can check the old and new prices side by side. This sample exchange has no balance to collect or refund.']
      ]
    },
    pickup: {
      text: 'When a shopper selects a parcel locker, the person packing the order needs that exact location. Our Wix app saves the pickup point with the order and connects the shipping dashboard to Packeta.',
      market: 'Wix App Market',
      url: 'https://www.wix.com/app-market/creet-pickup-points-for-packeta',
      page: 'https://creet.in/pickup-points-for-packeta/',
      screens: [
        ['Checkout', 'assets/checkout.png', 'The app looks up pickup points near the delivery address and shows the available locations and prices at checkout.'],
        ['Shipping', 'assets/packets.png', 'With an approved Packeta account, the merchant can check the order data, create a packet and print its label from the dashboard.']
      ]
    },
    reconcile: {
      text: 'We built a Google Sheets add-on that compares GSTR-2B with a purchase register. It flags invoice differences and drafts supplier follow-ups for the accountant to review.',
      market: 'Google Workspace Marketplace',
      url: 'https://workspace.google.com/marketplace/app/gstr2b_reconciler/1005859264831',
      page: 'https://creet.in/gstr2b/',
      screens: [
        ['Results', '../gstr2b/img/shot-2-result-panel.png', 'The sample run shows 12 matches and 5 mismatches. The sidebar also shows which invoices appear in just one file.'],
        ['Follow-ups', '../gstr2b/img/shot-5-follow-ups.png', 'The accountant gets a draft message for each supplier and can check the invoice details before sending.']
      ]
    }
  };
  const cards = all('.project');
  // One project, three parts. All sample replies are written locally for this concept.
  const tabs=all('.file-tabs button');
  const sheets=all('.sleeve [role="tabpanel"]');
  function openSheet(n) {
    $('.binder').dataset.tab=n;
    tabs.forEach((button,i)=>{
      button.setAttribute('aria-selected',String(i===n));
      button.tabIndex=i===n?0:-1;
      sheets[i].hidden=n!==i;
    });
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>openSheet(i));
    tab.addEventListener('keydown',e=>{
      const target={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
      if(target==null) return;
      e.preventDefault();
      openSheet(target);tabs[target].focus({preventScroll:true});
    });
  });
  const enquiries=[
    [$('#question').textContent,$('#answer').textContent],
    ['“There are three of us. Is the Garden Suite big enough?”','The Garden Suite sleeps two. If you share your dates, we can check which rooms would suit a group of three.'],
    ['“Can you arrange a car from the airport on Friday?”','Which airport are you flying into, and when do you land? We’ll check availability and share a fare before you book.']
  ];
  const examples=all('.example-switch button');
  examples.forEach((btn,i)=>btn.addEventListener('click',()=>{
    examples.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    $('#question').textContent=enquiries[i][0];
    $('#answer').textContent=enquiries[i][1];
  }));
  function reflectHash(){
    const n=['#website','#ai-setup','#marketing'].indexOf(location.hash);
    if(n<0) return;
    openSheet(n);
    tabs[n].focus({preventScroll:true});
    $('#palma').scrollIntoView({block:'center'});
  }
  all('a[data-sheet]').forEach(a=>a.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault();
    history.pushState(null,'',a.hash);
    reflectHash();
  }));
  window.addEventListener('hashchange',reflectHash);
  reflectHash();


  const project = $('#project');
  const zoom = $('#zoom');
  const viewButtons = all('#view-buttons button');
  let current;
  function screen(index) {
    const item = cases[current].screens[index];
    viewButtons.forEach((b, n) => {
      b.textContent = cases[current].screens[n][0];
      b.setAttribute('aria-pressed', n === index ? 'true' : 'false');
    });
    $('#screenshot').dataset.view = current + '-' + index;
    $('#screen').src = item[1];
    $('#screen').alt = item[0] + ' screen for ' + $('#project-title').textContent;
    $('#screen-copy').textContent = item[2];
  }
  viewButtons.forEach((btn, i) => btn.addEventListener('click', () => screen(i)));
  const expanded = $('#large-screen');
  $('#screenshot').addEventListener('click', () => {
    expanded.src = $('#screen').src;
    expanded.alt = $('#screen').alt;
    expanded.classList.remove('large');
    zoom.showModal();
    expanded.parentElement.scrollTo(0, 0);
  });
  expanded.addEventListener('click', e => {
    const box = expanded.parentElement;
    const x = e.offsetX / expanded.offsetWidth;
    const y = e.offsetY / expanded.offsetHeight;
    expanded.classList.toggle('large');
    box.scrollTo(x * expanded.offsetWidth - box.clientWidth / 2, y * expanded.offsetHeight - box.clientHeight / 2);
  });

  function syncProject() {
    const card = cards.find(c => c.hash === location.hash);
    if (zoom.open) zoom.close();
    if (!card) {
      if (project.open) project.close();
      return;
    }
    current = card.hash.slice('#project-'.length);
    const hotel = current === 'palma';
    $('#hotel').hidden = !hotel;
    $('#case-view').hidden = hotel;
    $('#project-label').textContent = hotel ? 'Palma  /  Website concept' : 'Creet  /  ' + card.dataset.kind;
    project.setAttribute('aria-labelledby', hotel ? 'project-label' : 'project-title');
    if (!hotel) {
      const data = cases[current];
      $('#project-title').textContent = current === 'pickup' ? 'Pickup Points for Packeta' : card.dataset.name;
      $('#case-description').textContent = data.text;
      $('#market').textContent = data.market + ' ↗';
      $('#market').href = data.url;
      $('#product').href = data.page;
      screen(0);
    }
    if (!project.open) project.showModal();
    project.scrollTop = 0;
    $('[data-close]', project).focus({preventScroll:true});
  }
  function dismiss(dialog) {
    if (dialog === zoom) return zoom.close();
    if (history.state?.fromCreet) history.back();
    else {
      history.replaceState(null, '', '#portfolio');
      project.close();
      $('#portfolio').scrollIntoView();
    }
  }
  all('dialog').forEach(dialog => {
    $('[data-close]', dialog).addEventListener('click', () => dismiss(dialog));
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(dialog); });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dismiss(dialog);
    });
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (link.hash.startsWith('#project-')) {
      e.preventDefault();
      history.pushState({fromCreet:true}, '', link.hash);
      syncProject();
    }
    if (link.dataset.topic) $('#topic').value = link.dataset.topic;
  });
  $('#next-case').addEventListener('click', () => {
    const index = cards.findIndex(c => c.hash === location.hash);
    history.replaceState(history.state, '', cards[(index + 1) % cards.length].hash);
    syncProject();
  });
  $('.case-end a').addEventListener('click', e => {
    e.preventDefault();
    $('#topic').value = {palma:'Website design or redesign', returns:'Custom app or portal'}[current] || 'Integration or automation';
    project.close();
    history.replaceState(null, '', '#contact');
    $('#contact').scrollIntoView();
  });
  window.addEventListener('hashchange', syncProject);
  syncProject();

  // Hotel demonstration only. No network, saved dates, or actual reservations.
  const arrival = $('#arrival');
  const departure = $('#departure');
  const summary = $('#stay-output');
  function localDay(date) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  }
  const today = new Date();
  arrival.min = localDay(today);
  const dateAt = days => localDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
  arrival.value = dateAt(7);
  departure.value = dateAt(9);
  function constrainDates() {
    if (!arrival.value) return;
    const min = new Date(arrival.valueAsNumber + 86400000).toISOString().slice(0, 10);
    departure.min = min;
    if (!departure.value || departure.value < min) departure.value = min;
  }
  constrainDates();
  arrival.addEventListener('change', constrainDates);
  $('#dates').addEventListener('input', () => { summary.textContent = ''; });
  $('.go-suite').addEventListener('click', () => {
    $('.stay').scrollIntoView({block:'center'});
    arrival.focus({preventScroll:true});
  });
  $('#dates').addEventListener('submit', e => {
    e.preventDefault();
    const nights = (departure.valueAsNumber - arrival.valueAsNumber) / 86400000;
    const show = field => field.valueAsDate.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    summary.textContent = 'Garden Suite · ' + $('#guests').selectedOptions[0].textContent + ' · ' + nights + (nights === 1 ? ' night' : ' nights') + ' · ' + show(arrival) + ' to ' + show(departure);
    summary.scrollIntoView({block:'nearest'});
  });

  // Use the visitor's email app. Never put enquiry text in the page URL.
  const message = $('#message');
  const notice = $('#brief-note');
  const brief = $('#brief');
  const subject = () => 'Creet enquiry – ' + $('#topic').value;
  const body = () => 'Hello Creet,\n\n' + message.value.trim();
  function validate() {
    message.setCustomValidity(message.value.trim() ? '' : 'Please describe your project.');
    return brief.reportValidity();
  }
  const note = notice.textContent;
  brief.addEventListener('input', () => { message.setCustomValidity(''); notice.textContent = note; });
  brief.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) return;
    notice.textContent = 'Review the draft in your email app. If nothing opens, copy the brief and email support@creet.in.';
    location.href = 'mailto:support@creet.in?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(body());
  });
  $('#copy-brief').addEventListener('click', async () => {
    if (!validate()) return;
    const content = subject() + '\n\n' + body();
    try {
      await navigator.clipboard.writeText(content);
      notice.textContent = 'Brief copied. Paste it into an email to support@creet.in.';
    } catch {
      notice.textContent = 'Copy the selected project details and email support@creet.in.';
      message.select();
    }
  });
})();
