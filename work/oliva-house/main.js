/* OLIVA HOUSE — menu explorer + forms */
var MENU = [
  {id:'hummus',name:'Silky House Hummus',cat:'Mezze',desc:'Creamy chickpeas, tahini, lemon and extra virgin olive oil, finished with warm chickpeas.',ing:['Chickpeas','Tahini','Lemon','Olive oil'],diet:['Vegetarian','Vegan'],all:['Sesame'],pair:'Pairs well with warm flatbread.',price:185,plate:1},
  {id:'muhammara',name:'Roasted Pepper Muhammara',cat:'Mezze',desc:'Charred red peppers, walnuts and pomegranate molasses, ground coarse and served cool.',ing:['Red peppers','Walnuts','Pomegranate molasses','Cumin'],diet:['Vegetarian','Vegan'],all:['Tree nuts'],pair:'Pairs well with a glass of dry rosé.',price:195,plate:2},
  {id:'labneh',name:'Labneh with Zaatar',cat:'Mezze',desc:'Strained yoghurt, green zaatar, olive oil and a scatter of toasted seeds.',ing:['Yoghurt','Zaatar','Olive oil','Sesame seeds'],diet:['Vegetarian'],all:['Dairy','Sesame'],pair:'Pairs well with mint tea or a light white.',price:170,plate:3},
  {id:'baba',name:'Smoked Aubergine Baba',cat:'Mezze',desc:'Aubergine smoked over open flame, folded with tahini, lemon and garlic.',ing:['Aubergine','Tahini','Lemon','Garlic'],diet:['Vegetarian','Vegan'],all:['Sesame'],pair:'Pairs well with grilled flatbread.',price:175,plate:4},
  {id:'tabbouleh',name:'Herb Tabbouleh',cat:'Mezze',desc:'Parsley, mint, bulgur and tomato with lemon and olive oil. Heavy on the herbs, light on the grain.',ing:['Parsley','Mint','Bulgur','Tomato','Lemon'],diet:['Vegetarian','Vegan'],all:['Gluten'],pair:'Pairs well with grilled meats.',price:165,plate:5},
  {id:'halloumi',name:'Griddled Halloumi',cat:'Small Plates',desc:'Halloumi grilled until the edges crisp, with honey, thyme and toasted sesame.',ing:['Halloumi','Honey','Thyme','Sesame'],diet:['Vegetarian'],all:['Dairy','Sesame'],pair:'Pairs well with a cold lager.',price:210,plate:6},
  {id:'calamari',name:'Charred Calamari',cat:'Small Plates',desc:'Calamari grilled over charcoal, lemon, chilli and a spoon of skordalia.',ing:['Calamari','Lemon','Chilli','Potato','Garlic'],diet:['Gluten-free'],all:['Molluscs'],pair:'Pairs well with a crisp white.',price:245,plate:1},
  {id:'saganaki',name:'Saganaki Prawns',cat:'Small Plates',desc:'Prawns baked in tomato, feta and ouzo, served in the dish they cooked in.',ing:['Prawns','Tomato','Feta','Ouzo'],diet:['Gluten-free'],all:['Crustaceans','Dairy','Alcohol'],pair:'Pairs well with a mineral white.',price:295,plate:2},
  {id:'fattoush',name:'Toasted Fattoush',cat:'Small Plates',desc:'Crisp lettuce, radish, sumac and toasted pita, dressed at the table.',ing:['Lettuce','Radish','Sumac','Pita','Olive oil'],diet:['Vegetarian','Vegan'],all:['Gluten'],pair:'Pairs well with mezze plates.',price:180,plate:3},
  {id:'vineleaves',name:'Stuffed Vine Leaves',cat:'Small Plates',desc:'Vine leaves rolled with rice, herbs and lemon, served cool with olive oil.',ing:['Vine leaves','Rice','Parsley','Lemon'],diet:['Vegetarian','Vegan'],all:[],pair:'Pairs well with labneh.',price:190,plate:4},
  {id:'seabass',name:'Mediterranean Grilled Seabass',cat:'Main Courses',desc:'Whole seabass grilled over charcoal with herbs, lemon and seasonal vegetables.',ing:['Seabass','Fresh herbs','Lemon','Seasonal vegetables'],diet:['Gluten-free'],all:['Fish'],pair:'Pairs well with a fresh citrus salad.',price:420,plate:5},
  {id:'lamb-shank',name:'Slow Lamb Shank',cat:'Main Courses',desc:'Lamb shank braised six hours in tomato, cinnamon and dried lime, on freekeh.',ing:['Lamb','Tomato','Cinnamon','Dried lime','Freekeh'],diet:[],all:['Gluten'],pair:'Pairs well with a glass of Syrah.',price:480,plate:6},
  {id:'maqluba',name:'Maqluba of the Day',cat:'Main Courses',desc:'Layered rice, aubergine and chicken, turned out at the table and served with yoghurt.',ing:['Rice','Aubergine','Chicken','Yoghurt','Spices'],diet:[],all:['Dairy'],pair:'Pairs well with a green salad.',price:365,plate:1},
  {id:'fish-sayadieh',name:'Sayadieh Fish and Rice',cat:'Main Courses',desc:'Spiced rice cooked in fish stock with caramelised onion and a fillet on top.',ing:['White fish','Rice','Onion','Cumin','Coriander'],diet:[],all:['Fish'],pair:'Pairs well with tahini sauce.',price:395,plate:2},
  {id:'musakhan',name:'Musakhan Chicken',cat:'Main Courses',desc:'Roast chicken over taboon bread with sumac onions and toasted pine nuts.',ing:['Chicken','Taboon bread','Sumac','Onion','Pine nuts'],diet:[],all:['Gluten','Tree nuts'],pair:'Pairs well with a herb salad.',price:410,plate:3},
  {id:'mixed-grill',name:'Mixed Grill for Two',cat:'From the Grill',desc:'Chicken skewers, kofta and lamb chops with grilled tomato, onion and flatbread.',ing:['Chicken','Beef kofta','Lamb chops','Tomato','Onion'],diet:[],all:['Gluten'],pair:'Pairs well with muhammara.',price:760,plate:4},
  {id:'kofta',name:'Charcoal Kofta',cat:'From the Grill',desc:'Minced beef and lamb with parsley and onion, grilled on flat skewers.',ing:['Beef','Lamb','Parsley','Onion'],diet:[],all:[],pair:'Pairs well with tabbouleh.',price:390,plate:5},
  {id:'shish-tawook',name:'Shish Tawook',cat:'From the Grill',desc:'Chicken thigh marinated in yoghurt, lemon and garlic, grilled until charred.',ing:['Chicken','Yoghurt','Lemon','Garlic'],diet:['Gluten-free'],all:['Dairy'],pair:'Pairs well with fattoush.',price:355,plate:6},
  {id:'lamb-chops',name:'Grilled Lamb Chops',cat:'From the Grill',desc:'Four chops, salted early and grilled fast, with roasted aubergine.',ing:['Lamb','Aubergine','Rosemary','Olive oil'],diet:['Gluten-free'],all:[],pair:'Pairs well with a red from the Bekaa.',price:690,plate:1},
  {id:'octopus',name:'Grilled Octopus',cat:'From the Grill',desc:'Octopus braised then charred, with potato, capers and lemon oil.',ing:['Octopus','Potato','Capers','Lemon'],diet:['Gluten-free'],all:['Molluscs'],pair:'Pairs well with a dry white.',price:520,plate:2},
  {id:'kunafa',name:'Kunafa with Cheese',cat:'Desserts',desc:'Warm shredded pastry with soft cheese, orange blossom syrup and pistachio.',ing:['Kunafa pastry','Cheese','Orange blossom','Pistachio'],diet:['Vegetarian'],all:['Dairy','Tree nuts','Gluten'],pair:'Pairs well with Arabic coffee.',price:230,plate:3},
  {id:'muhalabia',name:'Muhalabia',cat:'Desserts',desc:'Milk pudding set with rose water, topped with pistachio and dried rose.',ing:['Milk','Rose water','Pistachio','Sugar'],diet:['Vegetarian','Gluten-free'],all:['Dairy','Tree nuts'],pair:'Pairs well with mint tea.',price:195,plate:4},
  {id:'baklava',name:'Pistachio Baklava',cat:'Desserts',desc:'Three layers of filo, pistachio and clarified butter, cut small on purpose.',ing:['Filo','Pistachio','Butter','Syrup'],diet:['Vegetarian'],all:['Gluten','Dairy','Tree nuts'],pair:'Pairs well with black coffee.',price:210,plate:5},
  {id:'figs',name:'Roast Figs and Labneh',cat:'Desserts',desc:'Figs roasted with honey and thyme over cold labneh with crushed walnuts.',ing:['Figs','Honey','Labneh','Walnut','Thyme'],diet:['Vegetarian','Gluten-free'],all:['Dairy','Tree nuts'],pair:'Pairs well with a sweet wine.',price:225,plate:6},
  {id:'mint-tea',name:'Fresh Mint Tea',cat:'Drinks',desc:'Gunpowder green tea with a handful of fresh mint, served in a glass.',ing:['Green tea','Mint','Sugar'],diet:['Vegan','Gluten-free'],all:[],pair:'Pairs well with dessert.',price:75,plate:1},
  {id:'lemonade',name:'Rose Lemonade',cat:'Drinks',desc:'Pressed lemon, rose syrup and soda over ice.',ing:['Lemon','Rose syrup','Soda'],diet:['Vegan','Gluten-free'],all:[],pair:'Pairs well with mezze.',price:95,plate:2},
  {id:'ayran',name:'House Ayran',cat:'Drinks',desc:'Salted yoghurt drink, whisked to a foam, with dried mint.',ing:['Yoghurt','Salt','Mint'],diet:['Vegetarian','Gluten-free'],all:['Dairy'],pair:'Pairs well with grilled meat.',price:70,plate:3},
  {id:'coffee',name:'Arabic Coffee',cat:'Drinks',desc:'Cardamom coffee poured from a brass dallah, served with a date.',ing:['Coffee','Cardamom','Date'],diet:['Vegan','Gluten-free'],all:[],pair:'Pairs well with kunafa.',price:85,plate:4}
];

(function () {
  'use strict';
  var burger = document.getElementById('burger'), nav = document.getElementById('navlinks');
  if (burger && nav) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var root = document.querySelector('[data-menu-explorer]');
  if (root) {
    var catWrap = root.querySelector('.menu-explorer__categories');
    var track = root.querySelector('.menu-explorer__track');
    var detail = root.querySelector('.menu-explorer__detail');
    var prev = root.querySelector('[data-menu-prev]');
    var next = root.querySelector('[data-menu-next]');
    var cats = ['All'].concat(MENU.map(function (m) { return m.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var current = 'All', selected = MENU[0].id;

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
    function visible() { return current === 'All' ? MENU.slice() : MENU.filter(function (m) { return m.cat === current; }); }

    function renderCats() {
      catWrap.innerHTML = cats.map(function (c) {
        return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (c === current) + '">' + esc(c) + '</button>';
      }).join('');
      Array.prototype.forEach.call(catWrap.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function () { current = b.dataset.cat; renderCats(); renderTrack(); });
      });
    }

    function renderTrack() {
      var items = visible();
      if (!items.length) {
        track.innerHTML = '<p class="empty">No dishes in this category yet.</p>';
        detail.innerHTML = '<div><h3>Nothing here</h3><p class="d">Try another category.</p></div><div></div>';
        return;
      }
      if (!items.some(function (m) { return m.id === selected; })) selected = items[0].id;
      track.innerHTML = items.map(function (m) {
        return '<button type="button" class="dish" data-id="' + m.id + '" aria-pressed="' + (m.id === selected) + '">' +
          '<div class="plate plate--' + m.plate + '" aria-hidden="true"></div>' +
          '<div class="b"><span class="cat">' + esc(m.cat) + '</span><h3>' + esc(m.name) + '</h3>' +
          '<span class="price">EGP ' + m.price + '</span></div></button>';
      }).join('');
      Array.prototype.forEach.call(track.querySelectorAll('.dish'), function (b) {
        b.addEventListener('click', function () { selected = b.dataset.id; renderTrack(); });
      });
      renderDetail();
    }

    function renderDetail() {
      var m = MENU.filter(function (x) { return x.id === selected; })[0];
      if (!m) return;
      detail.innerHTML =
        '<div>' +
          '<span class="meta">' + esc(m.cat) + '</span>' +
          '<h3>' + esc(m.name) + '</h3>' +
          '<p class="d">' + esc(m.desc) + '</p>' +
          '<dl>' +
            '<dt>Ingredients</dt><dd>' + esc(m.ing.join(', ')) + '</dd>' +
            '<dt>Pairing</dt><dd>' + esc(m.pair) + '</dd>' +
            '<dt>Price</dt><dd class="price">EGP ' + m.price + ' &middot; illustrative</dd>' +
          '</dl>' +
        '</div>' +
        '<div>' +
          '<p style="font:700 9.5px/1.8 var(--num);letter-spacing:.14em;text-transform:uppercase;color:var(--olive);margin:0 0 8px">Dietary</p>' +
          '<div class="tags" style="margin-bottom:18px">' + (m.diet.length ? m.diet.map(function (t) { return '<span class="tag tag--diet">' + esc(t) + '</span>'; }).join('') : '<span class="tag">No dietary labels</span>') + '</div>' +
          '<p style="font:700 9.5px/1.8 var(--num);letter-spacing:.14em;text-transform:uppercase;color:var(--terra);margin:0 0 8px">Allergens</p>' +
          '<div class="tags">' + (m.all.length ? m.all.map(function (t) { return '<span class="tag tag--allergen">' + esc(t) + '</span>'; }).join('') : '<span class="tag">None declared</span>') + '</div>' +
        '</div>';
    }

    function step(dir) {
      var card = track.querySelector('.dish');
      if (!card) return;
      var w = card.getBoundingClientRect().width + 18;
      track.scrollBy({ left: dir * w * 2, behavior: 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    renderCats(); renderTrack();
  }

  /* mobile reservation bar: hide while the booking form is on screen */
  var bar = document.getElementById('resbar');
  var form = document.getElementById('reserve');
  if (bar && form && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.hidden = entries[0].isIntersecting;
    }, { threshold: 0.25 }).observe(form);
  }

  /* reservation / inquiry forms */
  Array.prototype.forEach.call(document.querySelectorAll('form[data-demo-form]'), function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = f.querySelector('.err'), bad = [];
      var name = f.querySelector('[name=name]'), phone = f.querySelector('[name=phone]'),
          email = f.querySelector('[name=email]'), date = f.querySelector('[name=date]'),
          guests = f.querySelector('[name=guests]'), consent = f.querySelector('[name=consent]');
      if (name && !name.value.trim()) bad.push('your name');
      if (phone && !phone.value.trim()) bad.push('a phone number');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) bad.push('a valid email');
      if (date && date.value) {
        var today = new Date(); today.setHours(0,0,0,0);
        if (new Date(date.value + 'T12:00:00') < today) bad.push('a date that is not in the past');
      } else if (date) { bad.push('a date'); }
      if (guests && (Number(guests.value) < 1 || Number(guests.value) > 12)) bad.push('a party between 1 and 12');
      if (consent && !consent.checked) bad.push('the confirmation box');
      if (bad.length) { err.textContent = 'Please add ' + bad.join(', ') + '.'; return; }
      err.textContent = '';
      var sum = document.getElementById('fsum');
      if (sum) {
        var parts = [name.value.trim()];
        if (date && date.value) parts.push(date.value);
        if (f.querySelector('[name=time]') && f.querySelector('[name=time]').value) parts.push(f.querySelector('[name=time]').value);
        if (guests && guests.value) parts.push(guests.value + ' guests');
        if (f.querySelector('[name=occasion]') && f.querySelector('[name=occasion]').value) parts.push(f.querySelector('[name=occasion]').value);
        sum.textContent = parts.join(' · ');
      }
      f.hidden = true;
      var done = document.getElementById('fdone');
      if (done) { done.hidden = false; done.focus({ preventScroll: true }); }
      if (bar) bar.hidden = true;
    });
  });

  /* min date on date inputs */
  var d = new Date(), iso = d.toISOString().slice(0, 10);
  Array.prototype.forEach.call(document.querySelectorAll('input[type=date]'), function (i) { i.min = iso; });
})();
