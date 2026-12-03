(function initSaahiUniversalFleetAndCharters() {
  const isHome = /(^|\/)(index\.html)?$/i.test(window.location.pathname);
  const rootEl = document.querySelector('.container') || document.querySelector('main');
  if (!rootEl) return;
    if (!document.getElementById('saahiCorporateBrandHeader')) {
    const pathLower = window.location.pathname.toLowerCase();
    let stateLabel = 'Telangana, Andhra Pradesh & Karnataka Operations';
    if (pathLower.includes('andhra')) stateLabel = 'Andhra Pradesh State Operations';
    else if (pathLower.includes('telangana')) stateLabel = 'Telangana State Operations';
    else if (pathLower.includes('karnataka')) stateLabel = 'Karnataka State Operations';

    // 1. Update small navbar logo to the new matte blue eagle & hide old white-box bird
    document.querySelectorAll('img').forEach(function (img) {
      const s = (img.getAttribute('src') || '').toLowerCase();
      if ((s.includes('eagle') || s.includes('bird') || s.includes('logo')) && !s.includes('saahi-eagle-logo')) {
        if (img.offsetHeight <= 70) {
          img.src = 'assets/saahi-eagle-logo.png';
          img.style.borderRadius = '50%';
          img.style.border = '1.5px solid #D4AF37';
        } else {
          const box = img.closest('div');
          if (box && box.offsetHeight > 120 && box.offsetHeight < 450) box.style.display = 'none';
        }
      }
    });

    // 2. Replace duplicate hero heading directly with the unified Matte Blue Eagle Brand Lockup
    const heroH1 = Array.from(document.querySelectorAll('h1')).find(function (h) {
      return (h.textContent || '').toLowerCase().includes('saahirides');
    });
    const heroContainer = heroH1 ? heroH1.parentElement : null;

    if (heroContainer) {
      const oldSub = heroContainer.querySelector('p');
      if (oldSub) oldSub.style.display = 'none';

      const brandLockup = document.createElement('div');
      brandLockup.id = 'saahiCorporateBrandHeader';
      brandLockup.style.cssText = 'display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin:10px 0 16px';
      brandLockup.innerHTML =
        '<img src="assets/saahi-eagle-logo.png" alt="SaahiRides Transit Pvt. Ltd." style="width:88px;height:88px;border-radius:50%;object-fit:cover;border:2.5px solid #D4AF37;background:#06122E;flex-shrink:0;box-shadow:0 4px 18px rgba(0,240,255,.18)">' +
        '<div style="display:flex;flex-direction:column;gap:5px">' +
          '<div style="font-size:28px;font-weight:900;color:#FFE27A;line-height:1.15;letter-spacing:.3px">SaahiRides Transit Pvt. Ltd.</div>' +
          '<div style="font-size:15.5px;font-weight:800;color:#00F0FF">SaahiRides - SaafeRide @ SaahiPrice • Monitored from Hyderabad Core HQ</div>' +
          '<div style="display:inline-block;margin-top:3px;padding:5px 14px;border-radius:999px;background:rgba(212,175,55,.18);border:1.5px solid #D4AF37;color:#fff;font-size:13.5px;font-weight:800;width:fit-content">📍 ' + stateLabel + '</div>' +
        '</div>';

      heroH1.replaceWith(brandLockup);
    }
  }


    const brandHeader = document.createElement('div');
    brandHeader.id = 'saahiCorporateBrandHeader';
    brandHeader.style.cssText = 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;background:linear-gradient(135deg,#06122E,#0b1c3d);border:1.5px solid rgba(212,175,55,.45);border-radius:16px;padding:16px 20px;margin:14px 24px 10px';
    brandHeader.innerHTML = '<img src="assets/saahi-eagle-logo.png" alt="SaahiRides Transit Pvt. Ltd." style="width:76px;height:76px;border-radius:50%;object-fit:cover;border:2px solid #D4AF37;background:#06122E;flex-shrink:0"><div style="display:flex;flex-direction:column;gap:4px"><div style="font-size:22px;font-weight:900;color:#FFE27A;letter-spacing:.3px">SaahiRides Transit Pvt. Ltd.</div><div style="font-size:14.5px;font-weight:800;color:#00F0FF">SaahiRides - SaafeRide @ SaahiPrice • Monitored from Hyderabad Core HQ</div><div style="display:inline-block;margin-top:3px;padding:4px 12px;border-radius:999px;background:rgba(212,175,55,.16);border:1px solid #D4AF37;color:#fff;font-size:13px;font-weight:800;width:fit-content">📍 ' + stateLabel + '</div></div>';

    rootEl.insertBefore(brandHeader, rootEl.firstChild);
  }

  if (!document.getElementById('saahiCommonGridStyle')) {
    const style = document.createElement('style');
    style.id = 'saahiCommonGridStyle';
    style.textContent =
      '.common-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important}' +
      '@media(max-width:900px){.common-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}' +
      '@media(max-width:600px){.common-grid{grid-template-columns:1fr!important}}';
    document.head.appendChild(style);
  }

  if (!isHome) {
    const hubBar = document.querySelector('.hub-bar');
    if (hubBar && !hubBar.querySelector('a[href="tariff-guide.html"]')) {
      hubBar.insertAdjacentHTML(
        'beforeend',
        '<a href="tariff-guide.html" class="hub-pill">📋 Approved Tariff</a><a href="premium-privilege.html" class="hub-pill" style="border-color:#00F0FF;color:#00F0FF">👑 Premium Protocol</a><a href="pan-india-hub.html" class="hub-pill">🇮🇳 Pan-India Tiers</a>'
      );
    }

    const openInfoModal = function (id, icon, title, bodyHtml, borderColor) {
      borderColor = borderColor || '#D4AF37';
      let m = document.getElementById(id);
      if (!m) {
        m = document.createElement('div');
        m.id = id;
        m.style.cssText = 'position:fixed;inset:0;background:rgba(3,8,23,.88);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px';
        m.innerHTML =
          '<div style="max-width:460px;width:100%;background:#0b1c3d;border:2px solid ' + borderColor + ';border-radius:16px;padding:24px;text-align:center;color:#fff">' +
            '<div style="font-size:34px;margin-bottom:8px">' + icon + '</div>' +
            '<h3 style="margin:6px 0 8px;color:#FFE27A;font-size:21px">' + title + '</h3>' +
            '<p style="margin:0 0 16px;font-size:14px;color:#dbe4f4;line-height:1.55">' + bodyHtml + '</p>' +
            '<button type="button" onclick="document.getElementById(\'' + id + '\').style.display=\'none\'" style="padding:10px 22px;border-radius:9px;border:0;background:#D4AF37;color:#06122E;font-weight:900;cursor:pointer">Got It</button>' +
          '</div>';
        document.body.appendChild(m);
      } else {
        m.style.display = 'flex';
      }
    };

    const commonGrid = document.querySelector('.common-grid');
    if (commonGrid && !commonGrid.dataset.saahiNineCards) {
      commonGrid.dataset.saahiNineCards = 'true';
      commonGrid.innerHTML =
        '<a href="tariff-guide.html" class="common-card">' +
          '<h3>₹ Price Pages &amp; Subscriptions</h3>' +
          '<p>Central 30 km cumulative On-Demand slabs, Outstation tariffs &amp; 30-day Route-Lock plans.</p>' +
        '</a>' +
        '<a href="#saahiUniversalFleetSection" class="common-card" id="saahiCardVehicles">' +
          '<h3>🚗 Vehicle Categories</h3>' +
          '<p>Sawari (Bike Standard 110cc, Express 125cc, Super Fast 150cc, Scooty, EV, Auto, Cab), Rental &amp; Outstation lists.</p>' +
        '</a>' +
        '<a href="premium-privilege.html" class="common-card" style="border-color:#00F0FF">' +
          '<h3 style="color:#00F0FF">💎 Premium Pricing &amp; Privilege Card</h3>' +
          '<p>≤12-month-old luxury fleet (₹41–₹63/km), ₹10K 50/50 rolling card, 3-hr TAT &amp; downloadable Pilgrimage Pass.</p>' +
        '</a>' +
        '<a href="#garage-coming-soon" class="common-card" id="saahiCardGarage">' +
          '<h3>🔧 Central Garage Network</h3>' +
          '<p>Centralised vehicle inspection bays, EV diagnostic centers &amp; upcoming SaahiRides Garage Services.</p>' +
        '</a>' +
        '<a href="#saahiKnowHowCharter" class="common-card" id="saahiCardKnowHow">' +
          '<h3>🛠️ Vehicle Know-How &amp; General Repair</h3>' +
          '<p>Free Petrol vs. EV basics, safe DIY home checks, breakdown troubleshooting &amp; workshop safety guardrails.</p>' +
        '</a>' +
        '<a href="#automobile-courses" class="common-card" id="saahiCardCourses">' +
          '<h3>🎓 Automobile Engineering &amp; Vehicle Designing Courses</h3>' +
          '<p>Upskilling &amp; certification programs in automobile engineering, EV systems &amp; vehicle design for employees.</p>' +
        '</a>' +
        '<a href="hr.html" class="common-card">' +
          '<h3>📋 HR Policies &amp; Charter</h3>' +
          '<p>Brand Ambassador dignity, Zero-Tipping, 24-hour KYC validation, uniform charter &amp; state HR governance.</p>' +
        '</a>' +
        '<a href="pan-india-hub.html" class="common-card">' +
          '<h3>🗺️ Common Pilgrimage &amp; 20 Destinations</h3>' +
          '<p>Pan-India temple circuits, family combos &amp; 20 curated destinations across India.</p>' +
        '</a>' +
        '<a href="ceo-blog.html" class="common-card">' +
          '<h3>📰 CEO\'s Blogs &amp; State News</h3>' +
          '<p>Official leadership announcements, state-level rollouts, policy updates &amp; founder insights.</p>' +
        '</a>';

      const cardVehicles = document.getElementById('saahiCardVehicles');
      if (cardVehicles) {
        cardVehicles.addEventListener('click', function (e) {
          e.preventDefault();
          const sec = document.getElementById('saahiUniversalFleetSection');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        });
      }

      const cardGarage = document.getElementById('saahiCardGarage');
      if (cardGarage) {
        cardGarage.addEventListener('click', function (e) {
          e.preventDefault();
          openInfoModal(
            'saahiGarageModal',
            '🔧',
            'SaahiRides Central Garage Network — Coming Soon!',
            'Centralised vehicle inspection bays, EV diagnostic centers &amp; partner service hubs launching shortly across Telangana, Andhra Pradesh &amp; Karnataka.'
          );
        });
      }

      const cardKnowHow = document.getElementById('saahiCardKnowHow');
      if (cardKnowHow) {
        cardKnowHow.addEventListener('click', function (e) {
          e.preventDefault();
          const sec = document.getElementById('saahiKnowHowCharter');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        });
      }

      const cardCourses = document.getElementById('saahiCardCourses');
      if (cardCourses) {
        cardCourses.addEventListener('click', function (e) {
          e.preventDefault();
          openInfoModal(
            'saahiCoursesModal',
            '🎓',
            'Automobile Engineering &amp; Vehicle Designing Courses',
            'Structured employee &amp; partner upskilling programs covering IC &amp; EV powertrains, chassis ergonomics, CAD vehicle designing, and certified diagnostics.',
            '#00F0FF'
          );
        });
      }
    }
  }

  if (document.getElementById('saahiUniversalFleetSection')) return;

  const VEHICLES_20 = [
    ['bike', 'Bike Standard (110cc)', '₹10 / km', 'Hero Splendor Plus / Bajaj Platina 100 / TVS Sport', '100cc–110cc everyday commuter bike for zero-surge solo rides.', 'bike-std', 'tariff-guide.html', '🏍️', '#FFE27A', 'assets/IMG-20261127-WA8425.jpg'],
    ['bike', 'Bike Express (125cc)', '₹12 / km', 'Honda Shine 125 / Bajaj Pulsar 125 / TVS Raider 125', '125cc nimble city express bike for faster office hops.', 'bike-express', 'tariff-guide.html', '🏍️', '#FFE27A', 'assets/IMG-20261127-WA6073.jpg'],
    ['bike', 'Bike Super Fast (150cc)', '₹13 / km', 'Bajaj Pulsar NS160 / TVS Apache RTR 160 / Yamaha FZ-S', '150cc–160cc priority-dispatch commuter motorcycle.', 'bike-superfast', 'tariff-guide.html', '🏍️', '#FFE27A', 'assets/IMG-20261127-WA6197.jpg'],
    ['scooty', 'Scooty Standard', '₹12 / km', 'TVS Scooty Pep+ / Hero Pleasure+ / Honda Dio', 'Lightweight 110cc gearless scooter for effortless neighborhood rides.', 'scooty-std', 'tariff-guide.html', '🛵', '#FFE27A', 'assets/IMG-20261127-WA3819.jpg'],
    ['scooty', 'Scooty Express', '₹13.50 / km', 'Honda Activa 6G / TVS Jupiter 110', 'Flat-footboard family scooter with front bag hook space.', 'scooty-express', 'tariff-guide.html', '🛵', '#FFE27A', 'assets/IMG-20261127-WA6669.jpg'],
    ['scooty', 'Scooty Super Fast', '₹15 / km', 'Suzuki Access 125 / TVS Ntorq 125 / Yamaha RayZR 125', '125cc high-pickup gearless scooter for brisk urban travel.', 'scooty-superfast', 'tariff-guide.html', '🛵', '#FFE27A', 'assets/IMG-20261127-WA2851.jpg'],
    ['scooty', 'Scooty EV (100% Electric)', '₹16 / km', 'Ather 450X / TVS iQube / Ola S1 Pro (Green Plate)', 'Whisper-quiet battery scooter with zero tailpipe smoke & zero vibration.', 'scooty-ev', 'tariff-guide.html', '⚡🛵', '#6ee7b7', 'assets/IMG-20261127-WA4036.jpg'],
    ['auto', 'Auto Standard', '₹16.50 / km', 'Bajaj RE Compact / Piaggio Ape City', 'Classic 3-seater city & market auto with zero surge pricing.', 'auto-std', 'tariff-guide.html', '🛺', '#FFE27A', 'assets/IMG-20261127-WA2911.jpg'],
    ['auto', 'Auto Express', '₹17.50 / km', 'Bajaj Maxima Z / TVS King Deluxe', 'Wide-cabin 3-passenger commuter auto for comfortable family hops.', 'auto-express', 'tariff-guide.html', '🛺', '#FFE27A', 'assets/IMG-20261127-WA9233.jpg'],
    ['auto', 'Auto Super Fast', '₹19 / km', 'Bajaj RE Optima / Piaggio Ape Xtra', 'Priority-dispatch 3-wheeler for quick station & office transfers.', 'auto-superfast', 'tariff-guide.html', '🛺', '#FFE27A', 'assets/IMG-20261127-WA4828.jpg'],

        ['auto', 'Electric Auto (100% EV)', '₹19 / km', 'Mahindra Treo / Piaggio Ape E-City (Green Plate)', 'Zero-smoke, low-noise battery e-Auto for smooth, jerk-free rides.', 'e-auto', 'tariff-guide.html', '⚡🛺', '#6ee7b7', 'assets/IMG-20261127-WA6066.jpg'],
    ['cab', 'Non-AC City Cab', '₹19.50 – ₹22 / km', 'Maruti WagonR Tour / Tata Tiago / Hyundai Santro', 'Weather-sealed 4-door hatchback cab (Std ₹19.50 | Exp ₹21 | Super Fast ₹22/km).', 'cab-nonac', 'tariff-guide.html', '🚖', '#FFE27A', 'assets/IMG-20261127-WA7266.jpg'],
    ['cab', 'AC City Cab', '₹22.50 – ₹25 / km', 'Maruti Dzire Tour / Hyundai Aura / Honda Amaze', 'Climate-controlled 4-door AC sedan cab (Std ₹22.50 | Exp ₹24 | Super Fast ₹25/km).', 'cab-ac', 'tariff-guide.html', '❄️🚖', '#FFE27A', 'assets/IMG-20261127-WA5662.jpg'],
    ['outstation', 'Outstation Sedan', '₹16/km Round | ₹18/km 1-Way', 'Toyota Etios / Maruti Suzuki Dzire', 'All-inclusive highway sedan (300 km both ways / 350 km single way min, +5% GST).', 'outstation-sedan', 'tariff-guide.html', '🛣️🚗', '#FFE27A', 'assets/IMG-20261127-WA1756.jpg'],
    ['outstation', 'Outstation SUV / Ertiga', '₹20/km Round | ₹22/km 1-Way', 'Maruti Suzuki Ertiga / Kia Carens', '6–7 seater family & temple-circuit MUV (toll, parking, fuel & driver bata included).', 'outstation-suv', 'tariff-guide.html', '🚙', '#FFE27A', 'assets/IMG-20261127-WA9932.jpg'],
    ['outstation', 'Outstation Innova / Crysta', '₹24/km Round | ₹25/km 1-Way', 'Toyota Innova Crysta', 'Captain-seat long-distance highway MUV (Hyderabad garage-to-garage all-inclusive).', 'outstation-innova', 'tariff-guide.html', '🚐', '#FFE27A', 'assets/IMG-20261127-WA5536.jpg'],
    ['premium', 'Premium Executive Sedan (≤12-Mo)', '₹63 / km', 'Toyota Camry Hybrid / Skoda Superb / C-Class / 3 Series', 'Strictly ≤12-month-old luxury sedan for C-Suite, Govt/PSU & VIP airport protocol (3-hr TAT).', 'premium-sedan', 'premium-privilege.html', '👑🚘', '#00F0FF', 'assets/IMG-20261127-WA4906.jpg'],
    ['premium', 'Premium Luxury MPV / SUV (≤12-Mo)', '₹48 / km', 'Toyota Innova Hycross ZX / Fortuner / Kia Carnival', 'Strictly ≤12-month-old executive MPV/SUV for corporate delegations (3-hr TAT; night ₹200/hr).', 'premium-mpv', 'premium-privilege.html', '👑🚙', '#00F0FF', 'assets/IMG-20261127-WA2957.jpg'],
    ['premium', 'Executive Group Van (≤12-Mo)', '₹41 / km', 'Force Urbania (10–17 Seater) / Executive Traveller', 'High-roof ≤12-month-old executive shuttle for board offsites & group airport arrivals.', 'premium-van', 'premium-privilege.html', '👑🚐', '#00F0FF', 'assets/IMG-20261127-WA6234.jpg'],
    ['premium', 'Luxury Caravan (Special Request)', 'Separate Bespoke Billing', 'Force Urbania Luxury Motorhome / Custom Overland Caravan', 'Available on special request with ≥1-month advance notice under separate bespoke billing.', 'luxury-caravan', 'premium-privilege.html', '🏕️👑', '#00F0FF', 'assets/IMG-20261127-WA5980.jpg']
  ];

  const cardsHtml = VEHICLES_20.map(function (v) {
    const cat = v[0], title = v[1], rate = v[2], models = v[3], desc = v[4], slug = v[5], link = v[6], emoji = v[7], badgeCol = v[8], imgPath = v[9];
    return '<a href="' + link + '" data-vcat="' + cat + '" data-slug="' + slug + '" style="text-decoration:none;background:#0b1c3d;border:1px solid rgba(212,175,55,.38);border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between">' +
      '<div>' +
        '<span style="font-size:10.5px;font-weight:900;color:' + badgeCol + ';text-transform:uppercase;display:block;margin-bottom:6px">' + cat.toUpperCase() + ' TIER</span>' +
        '<div style="background:linear-gradient(135deg,#06122E,#132b53);border-radius:10px;overflow:hidden;height:140px;margin-bottom:10px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(0,240,255,.22)">' +
          '<img src="' + imgPath + '" alt="' + title + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" style="width:100%;height:100%;object-fit:cover">' +
          '<div style="display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px">' +
            '<span style="font-size:38px;line-height:1">' + emoji + '</span>' +
            '<span style="font-size:10px;color:#00F0FF;font-weight:800">TAP FOR FARE &amp; BOOKING →</span>' +
          '</div>' +
        '</div>' +
        '<h3 style="margin:0 0 4px;color:#fff;font-size:16px">' + title + '</h3>' +
        '<div style="display:inline-block;padding:3px 9px;border-radius:6px;background:#D4AF37;color:#06122E;font-weight:900;font-size:12px;margin-bottom:6px">' + rate + '</div>' +
        '<p style="margin:0 0 6px;font-size:12.5px;color:#FFE27A;font-weight:700">' + models + '</p>' +
        '<p style="margin:0;font-size:13px;color:#cbd5e1;line-height:1.45">' + desc + '</p>' +
      '</div>' +
    '</a>';
  }).join('');

  const fleetSection = document.createElement('section');
  fleetSection.id = 'saahiUniversalFleetSection';
  fleetSection.className = 'panel';
  fleetSection.style.cssText = 'background:#071931;border:1.5px solid rgba(212,175,55,.48);border-radius:16px;padding:24px;margin:' + (isHome ? '18px 0' : '20px 24px');
  fleetSection.innerHTML =
    '<div style="text-align:center;max-width:900px;margin:0 auto">' +
      '<h2 style="margin:0 0 6px;color:#FFE27A">SaahiRides Complete 20-Model Vehicle List &amp; EV vs. Petrol Guide</h2>' +
      '<p style="margin:0;color:#dbe4f4;font-size:14.5px">Filter by category or tap any vehicle card for exact fare calculation &amp; booking.</p>' +
    '</div>' +
    '<div id="saahiFleetFilterBar" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:16px 0">' +
      '<button type="button" data-cat="all" style="padding:8px 14px;border-radius:9px;border:1px solid #D4AF37;background:#D4AF37;color:#06122E;font-weight:900;cursor:pointer;font-size:12.5px">All 20 Vehicles</button>' +
      '<button type="button" data-cat="bike" style="padding:8px 14px;border-radius:9px;border:1px solid #46618b;background:#0b1c3d;color:#fff;font-weight:800;cursor:pointer;font-size:12.5px">🏍️ Bikes</button>' +
      '<button type="button" data-cat="scooty" style="padding:8px 14px;border-radius:9px;border:1px solid #46618b;background:#0b1c3d;color:#fff;font-weight:800;cursor:pointer;font-size:12.5px">🛵 Scooty &amp; EV</button>' +
      '<button type="button" data-cat="auto" style="padding:8px 14px;border-radius:9px;border:1px solid #46618b;background:#0b1c3d;color:#fff;font-weight:800;cursor:pointer;font-size:12.5px">🛺 Autos &amp; e-Auto</button>' +
      '<button type="button" data-cat="cab" style="padding:8px 14px;border-radius:9px;border:1px solid #46618b;background:#0b1c3d;color:#fff;font-weight:800;cursor:pointer;font-size:12.5px">🚖 City Cabs</button>' +
      '<button type="button" data-cat="outstation" style="padding:8px 14px;border-radius:9px;border:1px solid #46618b;background:#0b1c3d;color:#fff;font-weight:800;cursor:pointer;font-size:12.5px">🚙 Outstation</button>' +
      '<button type="button" data-cat="premium" style="padding:8px 14px;border-radius:9px;border:1px solid #00F0FF;background:#0b1c3d;color:#00F0FF;font-weight:900;cursor:pointer;font-size:12.5px">👑 Premium (≤12-Mo)</button>' +
    '</div>' +
    '<div id="saahiFleetCardsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px">' + cardsHtml + '</div>';

  if (isHome) {
    const oldVehSec = document.getElementById('vehicle-lists');
    if (oldVehSec) oldVehSec.replaceWith(fleetSection);
    else rootEl.appendChild(fleetSection);
  } else {
    const extraWrap = document.createElement('div');
    extraWrap.innerHTML =
      '<section class="panel" style="background:#071931;border:1.5px solid rgba(212,175,55,.45);border-radius:16px;padding:24px;margin:20px 24px">' +
        '<h2 style="text-align:center;margin:0 0 14px;color:#FFE27A">🛡️ SaahiRides Customer Pillars (3 Core Guarantees)</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">' +
          '<article style="background:#0b1c3d;border:1px solid rgba(212,175,55,.4);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#FFE27A;font-size:16.5px">1. Zero-Surge &amp; 30 km Cumulative Slabs</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Predictable central fare slabs and 30-day Route-Lock subscriptions with zero hidden surge pricing across Sawari, Rentals &amp; Outstation.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(212,175,55,.4);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#FFE27A;font-size:16.5px">2. Inspected Fleet &amp; 24-Hr KYC Safety</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Central Garage safety standards, 24-hour KYC/DL/RC verified Brand Ambassadors, and strictly ≤12-month-old Premium VIP vehicles.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(212,175,55,.4);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#FFE27A;font-size:16.5px">3. Strict Zero-Tipping &amp; Zero-Argument</h3><p style="margin:0;font-size:14px;color:#dbe4f4">100% Zero-Tipping policy on every ride. Never argue over routes or billing—pause calmly and call <strong>+91 93479 46026</strong> immediately.</p></article>' +
        '</div>' +
      '</section>' +
      '<section class="panel" style="background:#071931;border:1.5px solid rgba(0,240,255,.42);border-radius:16px;padding:24px;margin:20px 24px">' +
        '<h2 style="text-align:center;margin:0 0 14px;color:#00F0FF">🤝 SaahiRides Driver Pillars &amp; Brand Ambassador Charter</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">' +
          '<article style="background:#0b1c3d;border:1px solid rgba(0,240,255,.35);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#00F0FF;font-size:16px">💼 75% Partner Split &amp; ₹0 Joining Fee</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Drivers retain <strong>75% fare share</strong> with <strong>₹0 joining fee</strong> and steady daily commuter rides through Route-Lock subscriptions.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(0,240,255,.35);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#00F0FF;font-size:16px">🎖️ Brand Ambassador Dignity &amp; Zero-Tipping</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Treat every SaahiRides partner with full dignity. Tipping is not expected; misconduct or harassment is strictly unacceptable.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(0,240,255,.35);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#00F0FF;font-size:16px">🛡️ 24-Hour KYC &amp; Zero-Argument Helpline</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Fast <strong>24-hour KYC/DL/RC verification</strong>, official T-shirt charter, and instant mediation at <strong>+91 93479 46026</strong>.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(0,240,255,.35);border-radius:14px;padding:18px"><h3 style="margin:0 0 6px;color:#00F0FF;font-size:16px">🎓 Central Garage &amp; Engineering Upskilling</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Access to Central Garage inspections, general repair guides, and employee courses in <strong>Automobile Engineering &amp; Vehicle Designing</strong>.</p></article>' +
        '</div>' +
      '</section>';

    extraWrap.appendChild(fleetSection);

    extraWrap.insertAdjacentHTML(
      'beforeend',
      '<section id="saahiKnowHowCharter" class="panel" style="background:#071931;border:1.5px solid rgba(110,231,183,.45);border-radius:16px;padding:24px;margin:20px 24px">' +
        '<h2 style="text-align:center;margin:0 0 12px;color:#6ee7b7">🔧 Free Vehicle Know-How &amp; Safe DIY Home Care Charter</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">' +
          '<article style="background:#0b1c3d;border:1px solid rgba(110,231,183,.38);border-radius:14px;padding:16px"><h3 style="margin:0 0 6px;color:#6ee7b7;font-size:16px">1. Automobile &amp; EV Basics (Free)</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Free guides on Petrol vs. EV drivetrains, CVT gearless systems, regenerative braking &amp; battery health.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(110,231,183,.38);border-radius:14px;padding:16px"><h3 style="margin:0 0 6px;color:#6ee7b7;font-size:16px">2. Safe DIY Checks at Home</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Tyre PSI &amp; tread checks, windshield washer &amp; coolant top-ups, air filter dust cleaning, 12V terminal care &amp; cabin fuses.</p></article>' +
          '<article style="background:#0b1c3d;border:1px solid rgba(110,231,183,.38);border-radius:14px;padding:16px"><h3 style="margin:0 0 6px;color:#6ee7b7;font-size:16px">3. Workshop Safety Guardrails</h3><p style="margin:0;font-size:14px;color:#dbe4f4">Safety rules on high-voltage orange EV cables &amp; brake hydraulics requiring a certified workshop. <a href="https://wa.me" target="_blank" rel="noopener" style="color:#FFE27A;font-weight:800">Register Interest →</a></p></article>' +
        '</div>' +
      '</section>'
    );

    const commonGrid = rootEl.querySelector('.common-grid');
    if (commonGrid && commonGrid.parentNode) {
      commonGrid.insertAdjacentElement('afterend', extraWrap);
    } else {
      const flashBarEl = rootEl.querySelector('.flash-bar') || rootEl.querySelector('footer');
      if (flashBarEl) rootEl.insertBefore(extraWrap, flashBarEl);
      else rootEl.appendChild(extraWrap);
    }
  }

  fleetSection.querySelectorAll('#saahiFleetFilterBar button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      fleetSection.querySelectorAll('#saahiFleetFilterBar button').forEach(function (b) {
        const isPrem = b.dataset.cat === 'premium';
        b.style.background = '#0b1c3d';
        b.style.color = isPrem ? '#00F0FF' : '#fff';
      });
      const activeIsPrem = btn.dataset.cat === 'premium';
      btn.style.background = activeIsPrem ? '#00F0FF' : '#D4AF37';
      btn.style.color = '#06122E';

      const selectedCat = btn.dataset.cat;
      fleetSection.querySelectorAll('#saahiFleetCardsGrid > a').forEach(function (card) {
        card.style.display = selectedCat === 'all' || card.dataset.vcat === selectedCat ? 'flex' : 'none';
      });
    });
  });
})();
